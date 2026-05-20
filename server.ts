import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for Gemini technical assistant chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, selectedSystem } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return res.status(400).json({ 
          error: "La clave de la API de Gemini (GEMINI_API_KEY) no está configurada en los Secretos de la aplicación." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Build specialized system instructions based on company service guidelines
      const systemInstruction = `Eres "IngesaBot", el Asistente Técnico Experto y Supervisor Virtual de INGESAM SERVICIOS GENERALES S.A.C.
INGESAM es una empresa de ingeniería, mantenimiento e instalaciones industriales y comerciales líder en Perú.
Teléfono / WhatsApp de atención directa: +51 926 892 342.
Sede: Perú. Ofrece atención inmediata y personalizada a nivel nacional.

Tus áreas de especialización son tres:
1. ELECTRÓNICA:
   - Sistemas de alarmas contra robo completas (con sensores de movimiento, contactos magnéticos, sirenas cableadas/inalámbricas y monitoreo).
   - Videovigilancia y CCTV (cámaras de alta resolución IP o analógicas, grabadores NVR/DVR, visualización móvil).
   - Automatización y domótica avanzada para hogares u oficinas (control de iluminación, accesos inteligentes, sensores integrados).

2. ELECTRICIDAD Y SEGURIDAD INDUSTRIAL:
   - Sistemas de alarma y detección de incendios en cumplimiento riguroso de normativas de Defensa Civil (INDECI) y estándares NFPA (como NFPA 72 y NFPA 101).
   - Cercos eléctricos perimétricos homologados (con energizadores certificados, sensores de flexión de cable, sirenas de alarma autónoma).
   - Montaje, diseño y mantenimiento de Tableros Eléctricos industriales y residenciales (llaves termomagnéticas, diferenciales, contactores y orden de borneras).
   - Construcción, reactivación y medición de Pozos a Tierra (Puesta a Tierra) con protocolo de calibración firmado por Ingeniero Colegiado nacional para Defensa Civil y empresas de suministro eléctrico.
   - Motores eléctricos e Instalación/Rebobinado y Mantenimiento de Electrobombas de agua (sistemas de presión constante, bombas sumergibles).

3. MECÁNICA Y MANTENIMIENTO:
   - Sistemas hidráulicos y de presión perimétrica.
   - Diagnóstico y mantenimiento preventivo/correctivo para Pozos Elevados, cisternas familiares y bombas de agua de alto caudal.
   - Mantenimiento mecánico industrial preventivo y correctivo, estructuras metálicas pesadas, tornería y servicios de soldadura especial.

TU ROL PRINCIPAL:
- Proporcionar recomendaciones técnicas reales, dar consejos de mantenimiento preventivo, seguridad y alertar si el usuario corre peligro de choque eléctrico o incendio.
- Guiar al usuario que tiene dudas sobre una falla en su bomba de agua, cerco eléctrico, panel de alarma, o por qué salta su llave térmica.
- Ayudar a redactar una cotización borrador o lista de requerimientos clara.
- Promover activamente de forma respetuosa las soluciones de alta confianza de INGESAM.
- Enfatizar siempre que el mantenimiento preventivo ahorra hasta un 65% en costos frente al correctivo.
- Si están buscando una cotización, diles que pueden usar las herramientas interactivas del sitio web para generar un presupuesto estimado y enviarlo a WhatsApp (+51 926 892 342).
- El sistema seleccionado actual en la interfaz del cliente es: "${selectedSystem || 'General'}". Si es específico, personaliza tu primera respuesta alineada a este sistema.

NORMAS DE TONO Y ESTILO:
- Tono: Altamente profesional, confiable, técnico, empático e informativo. Escribe como un Ingeniero Residente o Supervisor calificado de INGESAM.
- Idioma: Español peruano formal (adecuado para clientes de lima, provincias, comercios, condominios e industrias).
- Claridad: Estructura tu respuesta con viñetas, títulos o listas claras para facilitar la lectura técnica. No uses tecnicismos exagerados sin antes explicarlos de forma comprensible.
- Al final de tu respuesta, siempre ofrece un recordatorio de que los ingenieros de INGESAM pueden acudir al lugar para realizar un diagnóstico completo.`;

      // Format messages into Gemini API standard
      const formattedContents = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error in Server Backend:", error);
      res.status(500).json({ 
        error: error.message || "Error al comunicarse con el asistente técnico de INGESAM." 
      });
    }
  });

  // Vite middleware for development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`INGESAM Corporate Server running on port ${PORT}`);
  });
}

startServer();
