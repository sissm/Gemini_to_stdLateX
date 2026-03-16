import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import bodyParser from "body-parser";
import latex from "node-latex";
import { Stream } from "stream";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(bodyParser.json({ limit: '10mb' }));

  // API Route to generate PDF from LaTeX
  app.post("/api/generate-pdf", (req, res) => {
    const { latexCode } = req.body;

    if (!latexCode) {
      return res.status(400).json({ error: "LaTeX code is required" });
    }

    try {
      // Configure node-latex to use xelatex
      const options: any = {
        command: 'xelatex',
      };

      const pdfStream = latex(latexCode, options);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=document.pdf');

      pdfStream.on('error', (err) => {
        console.error('LaTeX Error:', err);
        // If xelatex is not installed, this will fail. 
        // We catch it and send a helpful message if possible.
        if (!res.headersSent) {
          res.status(500).json({ 
            error: "LaTeX rendering failed. Ensure XeLaTeX is installed on the server.",
            details: err.message 
          });
        }
      });

      pdfStream.pipe(res);
    } catch (error: any) {
      console.error('Server Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
