document.addEventListener('DOMContentLoaded', () => {
    const imageUpload = document.getElementById('imageUpload');
    const pixelSizeSlider = document.getElementById('pixelSize');
    const pixelSizeValue = document.getElementById('pixelSizeValue');
    const downloadBtn = document.getElementById('downloadBtn');
    const outputCanvas = document.getElementById('outputCanvas');
    const placeholderText = document.querySelector('.placeholder-text');
    const ctx = outputCanvas.getContext('2d');

    let originalImage = null;

    // 画像のアップロード処理
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 画像プレビュー用のFileReader
        const reader = new FileReader();

        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                originalImage = img;
                // キャンバスのサイズを画像に合わせる
                outputCanvas.width = img.width;
                outputCanvas.height = img.height;
                
                // UI状態の更新
                placeholderText.style.display = 'none';
                outputCanvas.classList.add('active');
                downloadBtn.disabled = false;

                // 初回描画
                applyPixelArtEffect();
            };
            img.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });

    // スライダーの値変更時に再描画
    pixelSizeSlider.addEventListener('input', (e) => {
        const size = e.target.value;
        pixelSizeValue.textContent = size;
        if (originalImage) {
            applyPixelArtEffect();
        }
    });

    // ドット絵変換ロジック
    function applyPixelArtEffect() {
        if (!originalImage) return;

        const size = parseFloat(pixelSizeSlider.value);
        // ドットのサイズに基づいて縮小スケールを計算（値が大きいほどスケールは小さくなる）
        const scale = 1 / size;
        const scaledWidth = Math.max(1, originalImage.width * scale);
        const scaledHeight = Math.max(1, originalImage.height * scale);

        // スムージングを無効化（これによってピクセルがクッキリする）
        ctx.imageSmoothingEnabled = false;

        // 1. 画像を指定の縮小サイズで描画（情報を間引く）
        ctx.drawImage(originalImage, 0, 0, scaledWidth, scaledHeight);

        // 2. 縮小した部分をキャンバス全体のサイズに拡大して描く（モザイク状になる）
        ctx.drawImage(
            outputCanvas,
            0, 0, scaledWidth, scaledHeight, // コピー元エリア
            0, 0, outputCanvas.width, outputCanvas.height // 描画先エリア
        );
    }

    // ダウンロード機能
    downloadBtn.addEventListener('click', () => {
        if (!originalImage) return;

        // Canvasの内容をデータURL(PNG)に変換
        const dataUrl = outputCanvas.toDataURL('image/png');
        
        // ダウンロード用のaタグを生成して発火
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `pixel-art_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
});
