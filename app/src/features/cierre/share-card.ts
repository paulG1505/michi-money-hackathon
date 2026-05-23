import html2canvas from 'html2canvas';

async function snapshot(el: HTMLElement): Promise<HTMLCanvasElement> {
  return html2canvas(el, { backgroundColor: null, scale: 2, useCORS: true });
}

export async function downloadCardAsPng(el: HTMLElement, filename: string): Promise<void> {
  const canvas = await snapshot(el);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function shareCardNative(el: HTMLElement, filename: string, text: string): Promise<boolean> {
  if (!('share' in navigator)) return false;
  const canvas = await snapshot(el);
  const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return false;
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], text, title: 'Mi cromo Michi Money' });
    return true;
  }
  return false;
}
