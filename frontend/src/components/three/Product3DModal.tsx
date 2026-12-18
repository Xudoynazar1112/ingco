import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { StoreHeroModel } from './StoreHeroModel';

interface Product3DModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  sku: string;
  modelUrl: string;
  image?: string;
}

export function Product3DModal({ open, onClose, title, sku, modelUrl, image }: Product3DModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const language = useAppStore((state) => state.language);
  const closeLabel = { uz: 'Yopish', ru: 'Закрыть', en: 'Close' }[language];

  useEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    element.showModal();
    return () => element.close();
  }, [open]);

  if (!open) return null;
  return (
    <dialog className="product-scene-dialog" ref={dialog} aria-labelledby="product-scene-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="product-scene-header">
        <div>
          <small>{sku} · 3D</small>
          <h2 id="product-scene-title">{title}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label={closeLabel}><X size={22} /></button>
      </div>
      <div className="product-scene-stage">
        <StoreHeroModel industrial={modelUrl.includes('grinder')} language={language} autoOpen>
          {image && <img src={image} alt="" />}
        </StoreHeroModel>
      </div>
    </dialog>
  );
}

export function resolveProductModelUrl(slug: string, name: string): string {
  return /silliq|bolgarka|grinder|шлиф/i.test(slug + ' ' + name)
    ? '/glb/grinder-viewer.glb'
    : '/glb/drill-viewer.glb';
}
