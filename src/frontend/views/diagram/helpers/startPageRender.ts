import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

export interface PageRender {
  task: RenderTask;
  done: Promise<void>;
}

// Vẽ một trang lên canvas (nền trắng để JPEG không bị đen). Trả về task để huỷ được.
export async function startPageRender(doc: PDFDocumentProxy, pageNumber: number, canvas: HTMLCanvasElement, scale: number): Promise<PageRender> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const task = page.render({ canvas, viewport, background: '#ffffff' });
  const done = task.promise.then(() => {
    page.cleanup();
  });
  return { task, done };
}
