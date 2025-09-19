import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const generateImage = async (prompt: string, imageType: string): Promise<string> => {
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `${prompt} in ${imageType} style, high quality, detailed`,
      size: "1024x1024",
      quality: "hd",
      n: 1,
    });

    // Verificar que la respuesta tenga datos
    if (!response.data || response.data.length === 0 || !response.data[0].url) {
      throw new Error('No image data returned from OpenAI');
    }

    return response.data[0].url;
  } catch (error: unknown) {
    console.error('Error generating image:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate image';
    throw new Error(errorMessage);
  }
};

export const generateContent = async (
  prompt: string, 
  tone: string, 
  audience: string, 
  hashtagCount: number
): Promise<{ description: string; hashtags: string[] }> => {
  try {
    const response = await openai.completions.create({
      model: "gpt-3.5-turbo-instruct",
      prompt: `IMPORTANTE: Responde SOLO con un JSON válido. No incluyas texto adicional.

Crea un post de Instagram en español con estos parámetros:
- PROMPT: ${prompt}
- TONO: ${tone}
- AUDIENCIA: ${audience}
- NÚMERO DE HASHTAGS: ${hashtagCount}

Estructura JSON requerida:
{
  "description": "descripción creativa aquí",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3"]
}

Reglas:
1. La descripción debe ser atractiva y en español (50-80 palabras)
2. Los hashtags deben ser relevantes y en minúsculas
3. Exactamente ${hashtagCount} hashtags
4. Sin símbolo # en los hashtags
5. Solo devuelve el JSON, sin texto adicional`,
      max_tokens: 500,
      temperature: 0.7,
    });

    const text = response.choices[0].text.trim();
    console.log('OpenAI raw response:', text);

    // Múltiples métodos para extraer JSON
    let jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonMatch = [text.substring(firstBrace, lastBrace + 1)];
      }
    }
    
    if (jsonMatch) {
      try {
        const content = JSON.parse(jsonMatch[0]);
        
        // Validar estructura básica
        if (content.description && content.hashtags) {
          return {
            description: content.description,
            hashtags: Array.isArray(content.hashtags) 
              ? content.hashtags.slice(0, hashtagCount)
              : ["ia", "tecnologia", "instagram"]
          };
        }
      } catch (parseError) {
        console.error('Error parsing JSON:', parseError);
      }
    }
    
    // Fallback: contenido por defecto
    return {
      description: `¡Imagen generada con IA! ${prompt}. Creado con tono ${tone} para ${audience}.`,
      hashtags: Array.from({ length: hashtagCount }, (_, i) => `hashtag${i + 1}`)
    };
    
  } catch (error: unknown) {
    console.error('Error in OpenAI API call:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate content';
    throw new Error(errorMessage);
  }
};