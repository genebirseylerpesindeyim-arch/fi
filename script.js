const imageInput = document.getElementById('imageInput');
const uploadArea = document.getElementById('uploadArea');
const pickImagesBtn = document.getElementById('pickImagesBtn');
const transformBtn = document.getElementById('transformBtn');
const statusEl = document.getElementById('status');
const outputGrid = document.getElementById('outputGrid');
const cardTemplate = document.getElementById('cardTemplate');

let files = [];

function openPicker() {
  imageInput.click();
}

function setFiles(nextFiles) {
  files = nextFiles.filter((file) => file.type.startsWith('image/'));
  statusEl.textContent = files.length
    ? `${files.length} görsel seçildi. Dönüştür butonuna basın.`
    : 'Geçerli bir görsel seçilmedi.';
}

pickImagesBtn.addEventListener('click', openPicker);
uploadArea.addEventListener('click', (event) => {
  if (event.target !== pickImagesBtn) {
    openPicker();
  }
});
uploadArea.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openPicker();
  }
});

uploadArea.addEventListener('dragover', (event) => {
  event.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (event) => {
  event.preventDefault();
  uploadArea.classList.remove('dragover');
  const droppedFiles = Array.from(event.dataTransfer?.files || []);
  setFiles(droppedFiles);
});

imageInput.addEventListener('change', (event) => {
  setFiles(Array.from(event.target.files || []));
});

transformBtn.addEventListener('click', async () => {
  if (!files.length) {
    statusEl.textContent = 'Önce en az bir görsel yükleyin.';
    return;
  }

  outputGrid.innerHTML = '';
  statusEl.textContent = 'Görseller 2:3 dikey formatta dönüştürülüyor...';

  for (let i = 0; i < files.length; i += 1) {
    const image = await loadImage(files[i]);
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    const canvas = card.querySelector('canvas');
    const note = card.querySelector('small');
    const link = card.querySelector('a');

    renderPortrait(canvas, image);

    const pngData = canvas.toDataURL('image/png');
    link.href = pngData;
    link.download = `${files[i].name.replace(/\.[^.]+$/, '')}-sora-2x3.png`;
    note.textContent = `#${i + 1} • 2:3 • yüz odak`;

    outputGrid.appendChild(card);
  }

  statusEl.textContent = 'Dönüştürme tamamlandı. PNG olarak indirebilirsiniz.';
});

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderPortrait(canvas, image) {
  const width = 800;
  const height = 1200;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);

  const srcAspect = image.width / image.height;
  const targetAspect = width / height;

  let drawW;
  let drawH;
  if (srcAspect > targetAspect) {
    drawH = height * 0.9;
    drawW = drawH * srcAspect;
  } else {
    drawW = width * 0.9;
    drawH = drawW / srcAspect;
  }

  const x = (width - drawW) / 2;
  const y = height * 0.08;

  ctx.save();
  ctx.filter = 'contrast(1.08) saturate(1.15)';
  ctx.drawImage(image, x, y, drawW, drawH);
  ctx.restore();

  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(255,255,255,0.8)');
  gradient.addColorStop(0.2, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.8, 'rgba(255,255,255,0)');
  gradient.addColorStop(1, 'rgba(255,255,255,0.85)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
