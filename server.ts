/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // Initialize Gemini API cleanly (lazy init / fallback if key is missing)
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API initialized successfully.");
  } else {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Gemini roleplay and suggest features will fallback to client simulation.");
  }

  // --- API Routes ---

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiConfigured: !!ai });
  });

  // Roleplay chat endpoint
  app.post("/api/gemini/roleplay", async (req, res) => {
    try {
      const { personaName, personaRole, userQuery, messageHistory } = req.body;

      if (!personaName || !personaRole || !userQuery) {
        return res.status(400).json({ error: "Missing required parameters: personaName, personaRole, userQuery" });
      }

      if (!ai) {
        // Fallback response if GEMINI_API_KEY is not set
        return res.json({
          text: `[ระบบจำลองเนื่องจากไม่ได้ตั้งค่า API Key] สวัสดีครับ/ค่ะ ฉันสวมบทบาทเป็น ${personaName} (${personaRole}) ฉันอยากพูดว่า: "${userQuery}" นั้นเป็นจุดที่ลำบากของฉันมากเลยนะ เรื่องหลักๆ คือค้นหาข้อมูลลำบาก สมัครยาก และตามเพจตามเว็บหลายกลุ่มจนเวียนหัวหมดแล้ว หวังว่าแอปก้าวอาสาจะช่วยตอบโจทย์ตรงนี้ได้นะ!`,
          fallback: true
        });
      }

      // Format conversation history for Gemini if any
      const historyPrompt = messageHistory && messageHistory.length > 0
        ? `บทสนทนาก่อนหน้านี้:\n${messageHistory.map((m: any) => `${m.role === 'user' ? 'ผู้สัมภาษณ์' : personaName}: ${m.text}`).join('\n')}\n\n`
        : '';

      const prompt = `${historyPrompt}ผู้สัมภาษณ์ถามว่า: "${userQuery}"\n\nจงตอบคำถามนี้ในฐานะที่เป็นคุณ โดยใช้ภาษาพูดภาษาไทยแบบธรรมชาติและเป็นกันเองที่สุด`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `คุณคือ '${personaName}' ผู้ซึ่งเป็นตัวแทนกลุ่มเป้าหมายหลักของแพลตฟอร์มจิตอาสา 'ก้าวอาสา' (Good Deed)
บทบาทของคุณคือ: ${personaRole}
จงสวมบทบาท (Roleplay) เป็นคนนี้อย่างแนบเนียน และตอบคำถามแบบสัมภาษณ์เจาะลึก Pain Points, พฤติกรรม (What they do), ความคิดลึกๆ (What they think) และความคาดหวังของตนอย่างแท้จริง
กฎการคุยที่ต้องปฏิบัติตามอย่างเคร่งครัด:
1. ตอบเป็นภาษาไทยภาษาพูดที่เป็นธรรมชาติมากๆ (Natural Colloquial Thai) เหมือนคุยเป็นกันเอง ไม่ใช้ภาษาทางการ ไม่เขียนเป็นโครงสร้างเรียงความ ไม่มีหัวข้อภาษาหนังสือวิชาการเด็ดขาด!
2. ใช้คำลงท้าย หางเสียง หรือคำอุทานเพิ่มความสมจริง เช่น "อ่ะนะ", "เนอะ", "แหละ", "เอาจริง", "คือแบบ...", "ปะ", "จริ๊งงง", "อ่ะ", "เลย", "หงุดหงิดอ่ะ", "งงมาก" ให้สมบทบาทวัยคนรุ่นใหม่ นิสิต/นักศึกษา หรือประชาชนทั่วไป
3. แสดงความรู้สึกที่มีต่อปัญหาจิตอาสา เช่น ค้นหาข้อมูลยาก ข้อมูลกระจัดกระจายไปทั่วหลากเพจ, ไม่รู้ว่างานไหนดียกเลิกเมื่อไหร่, กลัวไปแล้วไม่มีงาน หรือการเก็บชั่วโมงยุ่งยากที่อยากให้จบในแอปเดียว
4. ตอบให้สั้น กระชับ แต่อัดแน่นด้วยอินไซต์ที่เป็นธรรมชาติ ประมาณ 2-4 ประโยคต่อหนึ่งดราฟต์ เพื่อให้เข้ากับระบบแชทคุยที่รวดเร็ว`,
          temperature: 1.0,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Error in /api/gemini/roleplay:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Generate 5 custom topic-specific pain points in character
  app.post("/api/gemini/painpoints", async (req, res) => {
    try {
      const { personaName, personaRole, topic } = req.body;

      if (!personaName || !personaRole || !topic) {
        return res.status(400).json({ error: "Missing required parameters: personaName, personaRole, topic" });
      }

      if (!ai) {
        return res.json({
          text: `1. ไม่รู้ว่ามีจัดกิจกรรมเกี่ยวกับ ${topic} ที่ไหนบ้าง ต้องไปคอยกดติดตามทีละเพจโคตรเหนื่อยเลย\n2. ข้อมูลเกี่ยวกับงาน ${topic} ชอบประกาศกะทันหัน หรือประกาศวันที่จะจัดในวันถัดไปทำให้จัดตารางเวลาไปร่วมไม่ทัน\n3. กลัวไปแล้วองค์กรไม่ดูแลดี หรือไม่แจ้งล่วงหน้าว่าต้องเตรียมอุปกรณ์อะไรไปเพิ่ม เสียเที่ยวสุดๆ\n4. มีความอยากทำงานเกี่ยวกับ ${topic} นะ แต่ไม่มีเพื่อนไปด้วย เลยรู้สึกเขินๆ อายๆ ไม่อยากก้าวเท้าเริ่มหา\n5. หลังทำเสร็จบางที่ไม่มีกระดาษอนุมัติหรือใบรับรองชั่วโมงจิตอาสาให้ ค้างคาบ่นกับใครก็ไม่ได้สะสมพอร์ตไม่ได้`,
          fallback: true
        });
      }

      const prompt = `จงวิเคราะห์ความรู้สึกและปัญหาความยากลำบากในสถานที่เกี่ยวกับเรื่อง: "${topic}" 
ในมุมมองของคุณเอง ออกมาเป็นหัวข้อ Pain Point ทั้งหมด 5 ข้อภาษาพูดของกลุ่มเป้าหมายจริงๆ`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `คุณคือ '${personaName}' บทบาทของคุณคือ: ${personaRole}
จงสวมบทบาทเป็นคนคนนี้แล้วคิดวิเคราะห์ 'ปัญหา Pain Points' และความเป็นจริงในสถานที่รวมถึงความลำบากเรื่องที่ผู้ใช้อยากรู้ ออกมา 5 ข้อ
กฎการตอบ:
1. ตอบเป็นภาษาไทยภาษาพูดที่ดิบและเรียสที่สุด (ภาษาพูดที่เป็นธรรมชาติมากๆ คล้ายวัยรุ่นพ่นบ่นออกมา) มีความหงุดหงิด มีความเรียล ไม่ใช้ภาษาเขียน
2. แสดงถึงปัญหาและการประสานงานที่น่าปวดหัว หรือข้อมูลสับสน และความอึดอัดของการหาโอกาสทำดี
3. ลิสต์ออกมาเป็น 5 ข้อ เรียง 1-5 ชัดเจนอ่านง่าย และมีหางเสียงปนภาษาปากที่เป็นกันเอง`,
          temperature: 0.85,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Error in /api/gemini/painpoints:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Suggest/Co-create volunteer activity endpoint
  app.post("/api/gemini/suggest-activity", async (req, res) => {
    try {
      const { personaName, topic, category } = req.body;

      if (!ai) {
        // Mock fallback if no api key
        return res.json({
          title: `กิจกรรมก้าวอาสา: ${topic || 'ร่วมใจพัฒนาเพื่อสิ่งแวดล้อม'}`,
          description: `กิจกรรมก้าวอาสาที่เกิดจากความร่วมมือเพื่อช่วยแก้ปัญหาด้าน ${category || 'สิ่งแวดล้อม'} เน้นการสร้างสรรค์ร่วมกับชุมชนในพื้นที่ต่างๆ เพื่อคุณค่าวิชาการและการก้าวทำดีของคนรุ่นใหม่`,
          location: 'ลานกลางชุมชน หรือ พื้นที่เหมาะสมใกล้ตัว',
          hours: 6,
          thingsToPrepare: 'น้ำดื่ม, รอยยิ้ม, เสื้อผ้าสำหรับการลุยงานกลางแจ้ง',
          fallback: true
        });
      }

      const prompt = `ช่วยแนะนำหรือร่วมออกแบบกิจกรรมจิตอาสา (Good Deed Activity) ในหัวข้อ "${topic || 'ปรับปรุงภูมิทัศน์'}" ในหมวดหมู่ "${category || 'อื่นๆ'}" 
เพื่อตอบสนองความสนใจของคุณปัญหากลุ่มเป้าหมายอย่างไพเราะและอยากเข้าร่วมจริงๆ`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `คุณคือระบบสร้างไอเดียกิจกรรมจิตอาสาอัจฉริยะของแอป 'ก้าวอาสา' (Good Deed)
จงออกแบบและตอบข้อมูลกิจกรรมจิตอาสา 1 กิจกรรมในรูปแบบ JSON มีคุณสมบัติดังนี้:
{
  "title": "ชื่อโครงการที่โดนใจ วัยรุ่นและสาธารณชนอยากก้าวออกมาช่วยทำ",
  "description": "คำอธิบายภารกิจสั้นๆ ดึงดูดความสนใจ ชี้ให้เห็นว่าแก้ปัญหายังไง และทำไมคนรุ่นใหม่ต้องทำสิ่งนี้",
  "location": "สถานที่จัดกิจกรรมที่น่าสนใจ เจาะจงอำเภอหรือจังหวัด (เช่น ศูนย์เรียนรู้ชุมชนคลองสาน กรุงเทพฯ)",
  "hours": 4, // กำหนดจำนวนชั่วโมงจิตอาสา แนะนำระหว่าง 3 ถึง 8 ชั่วโมง (เป็นตัวเลขจำนวนเต็ม)
  "thingsToPrepare": "สิ่งที่อาสาสมัครต้องจัดเตรียมติดตัวมาบ้าง (คั่นด้วยจุลภาค)"
}
จัดสรรข้อมูลออกมาในรูปแบบ JSON ข้อความบริสุทธิ์เพื่อใช้วิเคราะห์ฝังลงแอปได้ทันที ห้ามใส่เครื่องหมาย \`\`\` json หรือ \`\`\` ครอบข้อความ ให้ส่งมอบเพียง JSON แท้ๆ`,
          responseMimeType: "application/json",
          temperature: 0.9,
        },
      });

      const responseText = response.text || "{}";
      const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const activityData = JSON.parse(cleanedJson);
      res.json(activityData);
    } catch (error: any) {
      console.error("Error in /api/gemini/suggest-activity:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // --- Vite Dev & Static File Middleware ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware loaded in Development mode.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA Fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Static file server configuration completed for Production.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}... Go to http://localhost:${PORT}`);
  });
}

startServer();
