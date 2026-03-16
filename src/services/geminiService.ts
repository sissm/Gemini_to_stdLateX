import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function convertToLatex(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: `Please convert the following conversation or text into a complete, professional LaTeX document. 
    Requirements:
    1. Use the 'article' document class.
    2. Include support for Chinese characters using the 'xeCJK' package.
    3. Use standard LaTeX math environments for formulas.
    4. The output must be a valid, complete LaTeX file starting with \\documentclass and ending with \\end{document}.
    5. Ensure the preamble includes:
       \\usepackage{xeCJK}
       \\usepackage{amsmath}
       \\usepackage{amssymb}
       \\usepackage{geometry}
       \\geometry{a4paper, margin=1in}
    6. If there are code blocks, use the 'listings' or 'verbatim' package.
    7. Do not include any markdown formatting around the LaTeX code (no triple backticks). Just the raw LaTeX.

    Input Text:
    ${text}`,
  });

  return response.text || "";
}
