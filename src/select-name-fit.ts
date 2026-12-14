let assignmentTextMeasure: CanvasRenderingContext2D | null | undefined;
export function observeAssignmentNameFit(select: HTMLSelectElement, onName: (name: string) => void) {
  let active = true;
  const measure = () => {
    if (!active) return;
    const label = select.value && select.selectedOptions[0]?.textContent?.trim();
    if (!label || !select.clientWidth) { onName(''); return; }
    const style = getComputedStyle(select);
    assignmentTextMeasure ??= document.createElement('canvas').getContext('2d');
    if (!assignmentTextMeasure) { onName(label); return; }
    assignmentTextMeasure.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
    const px = (value: string) => parseFloat(value) || 0;
    const width = assignmentTextMeasure.measureText(label).width + px(style.letterSpacing) * label.length;
    // Leave space for the native select arrow without changing its layout.
    const available = select.clientWidth - px(style.paddingLeft) - Math.max(24, px(style.paddingRight));
    onName(width > available ? label : '');
  };
  const update = () => queueMicrotask(measure);
  const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
  resize?.observe(select);
  select.addEventListener('change', update);
  window.addEventListener('resize', update);
  void document.fonts?.ready.then(update);
  update();
  return () => {
    active = false;
    resize?.disconnect();
    select.removeEventListener('change', update);
    window.removeEventListener('resize', update);
  };
}
