import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Lazy initialize GenAI client
let genAiClient: GoogleGenAI | null = null;
function getGenAi(): GoogleGenAI {
  if (!genAiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set. Gemini API calls will use fallback responses.');
    }
    genAiClient = new GoogleGenAI({
      apiKey: apiKey || 'DUMMY_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAiClient;
}

// Health route
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// AI Field Detection Endpoint
app.post('/api/detect-fields', async (req, res) => {
  try {
    const { imageBase64, ocrText, pageNumber = 1 } = req.body;

    if (!imageBase64 && !ocrText) {
      return res.status(400).json({ error: 'imageBase64 or ocrText is required' });
    }

    const ai = getGenAi();
    const model = 'gemini-3.6-flash';

    const systemInstruction = `Você é o motor de inteligência artificial do 'Preenchendo AI'.
Sua missão é analisar visualmente a página de um documento PDF e localizar EXATAMENTE e SOMENTE as lacunas de preenchimento (linhas em branco com '____', campos após dois-pontos como 'Endereço:', 'CPF:', 'Placa:', retângulos de entrada de dados, datas, assinaturas).

REGRA PRINCIPAL ABSOLUTA:
NUNCA CRIE CAMPOS EXTRAS.
Você deve detectar SOMENTE locais reais de preenchimento. Se houver dúvida se uma linha ou texto é um campo preenchível, IGNORE-A em vez de criar um campo incorreto.

Para cada campo detectado, forneça:
1. label: Nome do campo em português claro (ex: "CPF", "Endereço Residencial", "Placa do Veículo", "Data", "Assinatura")
2. type: Escolha estritamente um entre: ['Texto', 'CPF', 'RG', 'CNPJ', 'CEP', 'Telefone', 'Celular', 'E-mail', 'Data', 'Hora', 'Cidade', 'Estado', 'País', 'Valor monetário', 'Número', 'Placa', 'Chassi', 'Assinatura', 'Checkbox', 'Lista suspensa']
3. box: Posição X e Y do topo esquerdo da LACUNA DE PREENCHIMENTO (não do rótulo), e sua Largura (width) e Altura (height) em Porcentagem (0.0 a 100.0) em relação à largura/altura total da página.
4. confidence: Grau de certeza (0.8 a 1.0).

Retorne em formato JSON estruturado.`;

    const contents: any[] = [];

    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      contents.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: cleanBase64,
        },
      });
    }

    contents.push({
      text: `Analise o documento e identifique as coordenadas X/Y (em %) de cada lacuna de preenchimento. Texto OCR auxiliar:\n${ocrText || 'Nenhum'}`,
    });

    const response = await ai.models.generateContent({
      model,
      contents: { parts: contents },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fields: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  type: { type: Type.STRING },
                  x: { type: Type.NUMBER, description: 'Percent from left (0-100)' },
                  y: { type: Type.NUMBER, description: 'Percent from top (0-100)' },
                  width: { type: Type.NUMBER, description: 'Percent width (0-100)' },
                  height: { type: Type.NUMBER, description: 'Percent height (0-100)' },
                  confidence: { type: Type.NUMBER },
                },
                required: ['label', 'type', 'x', 'y', 'width', 'height'],
              },
            },
          },
          required: ['fields'],
        },
      },
    });

    const rawText = response.text || '{"fields":[]}';
    const parsed = JSON.parse(rawText);

    const formattedFields = (parsed.fields || []).map((f: any, idx: number) => ({
      id: `ai_field_${pageNumber}_${Date.now()}_${idx}`,
      pageNumber,
      label: f.label || `Campo ${idx + 1}`,
      type: f.type || 'Texto',
      value: '',
      box: {
        x: Number(f.x) || 10,
        y: Number(f.y) || 10,
        width: Number(f.width) || 20,
        height: Number(f.height) || 2.2,
      },
      fontSize: 10,
      fontFamily: 'Helvetica',
      align: 'left',
      color: '#0f172a',
      confidence: f.confidence || 0.9,
    }));

    res.json({ fields: formattedFields });
  } catch (err: any) {
    console.error('Error in /api/detect-fields:', err);
    res.status(500).json({ error: err.message || 'Failed to detect fields' });
  }
});

// AI Smart Auto-Fill Endpoint
app.post('/api/auto-fill-ai', async (req, res) => {
  try {
    const { prompt, fields } = req.body;

    if (!prompt || !fields || !Array.isArray(fields)) {
      return res.status(400).json({ error: 'prompt and fields array are required' });
    }

    const ai = getGenAi();
    const model = 'gemini-3.6-flash';

    const systemInstruction = `Você é o assistente de preenchimento automático do 'Preenchendo AI'.
Sua função é receber um texto em linguagem natural contendo dados de um cliente/usuário e extrair as informações correspondentes aos campos do formulário fornecido.

Retorne uma lista com o ID de cada campo e o valor formatado adequado (respeitando máscaras de CPF, CNPJ, telefone, CEP, datas e placas quando aplicável).`;

    const userMessage = `Texto fornecido pelo usuário:\n"${prompt}"\n\nCampos do formulário disponíveis:\n${JSON.stringify(
      fields.map((f) => ({ id: f.id, label: f.label, type: f.type })),
      null,
      2
    )}`;

    const response = await ai.models.generateContent({
      model,
      contents: userMessage,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            filledFields: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  fieldName: { type: Type.STRING },
                  value: { type: Type.STRING },
                },
                required: ['id', 'value'],
              },
            },
            summary: { type: Type.STRING, description: 'Resumo das informações preenchidas' },
          },
          required: ['filledFields'],
        },
      },
    });

    const rawText = response.text || '{"filledFields":[], "summary": ""}';
    const parsed = JSON.parse(rawText);

    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/auto-fill-ai:', err);
    res.status(500).json({ error: err.message || 'Failed to auto fill fields' });
  }
});

async function startServer() {
  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Preenchendo AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
