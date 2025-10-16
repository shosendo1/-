import React, { useState, useCallback } from 'react';

// TypeScript用の型定義を追加
interface GalleryItem {
  id: number;
  prompt: string;
  generatedImage: string;
}

// SVG icons
const UploadIcon = () => (
  <svg xmlns="http://www.w.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6.22 6.22l1.42 1.42m1.41-2.82l-1.41 2.82m7.49 7.49l-1.42-1.42M18 15h-4m-2.83-1.41l1.41-2.82M19 21v-4m2-2h-4m-3.78 3.78l-1.42-1.42" />
  </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
);


// ローディングスピナーコンポーネント
const LoadingSpinner = () => (
  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
);

// メインのAppコンポーネント
export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  
  const [patternImage, setPatternImage] = useState<string | null>(null);
  const [patternImageBase64, setPatternImageBase64] = useState<string | null>(null);
  const [patternImageMimeType, setPatternImageMimeType] = useState<string | null>(null);

  const [prompt, setPrompt] = useState<string>('');
  const [baseColor, setBaseColor] = useState<string>('');
  const [patternColor, setPatternColor] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [showOriginal, setShowOriginal] = useState<boolean>(false);

  // スタイル提案のリスト
  const styleSuggestions: string[] = ['唐紙', '和風モダン', '北欧風', 'サイバーパンク', '浮世絵風', 'アールデコ調', 'ミニマリスト', '琳派', '禅', 'ポップアート', '印象派'];

  // 画像が選択されたときのハンドラ
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(URL.createObjectURL(file));
      setImageMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImageBase64((reader.result as string)?.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handlePatternImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPatternImage(URL.createObjectURL(file));
      setPatternImageMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPatternImageBase64((reader.result as string)?.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };


  // プロンプトが変更されたときのハンドラ
  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

  // AIプロンプトアシスタント機能
  const handleGeneratePrompt = async () => {
    if (!prompt.trim()) {
      setError("プロンプトのヒントにするキーワードを先に入力してください。");
      return;
    }
    setIsGeneratingPrompt(true);
    setError(null);
    const apiKey = "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{
        parts: [{
          text: `画像生成AIのための、より芸術的で詳細なプロンプトを日本語で提案してください。ユーザーが入力したキーワード「${prompt}」を元に、情景が目に浮かぶような美しい文章を一つだけ作成してください。`
        }]
      }],
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`APIエラー: ${response.status}`);
      const result = await response.json();
      const suggestedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (suggestedText) {
        setPrompt(suggestedText.replace(/\"/g, "")); // ダブルクォテーションを削除
      } else {
        throw new Error("AIからの提案がありませんでした。");
      }
    } catch (e: any) {
      setError(e.message || "プロンプトの提案に失敗しました。");
      console.error(e);
    } finally {
      setIsGeneratingPrompt(false);
    }
  };


  // 画像生成処理
  const generateImage = useCallback(async (currentPrompt: string, bColor: string, pColor: string, imageBase64: string, mimeType: string, patternBase64: string | null, patternMimeType: string | null) => {
    setIsLoading(true);
    setError(null);
    const apiKey = "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`;

    let finalPrompt = "";
    const parts: any[] = [];

    if (patternBase64 && patternMimeType) {
        finalPrompt = `命令: 画像編集\n入力1: 部屋の画像\n入力2: 紋様の画像\n編集対象: 1枚目の画像の襖\n編集内容: 2枚目の画像の柄を使用\n`;
        if (bColor) finalPrompt += `地色: 「${bColor}」\n`;
        if (pColor) finalPrompt += `紋の色: 「${pColor}」\n`;
        if (currentPrompt) finalPrompt += `配置指示: 「${currentPrompt}」\n`;
        finalPrompt += `厳守ルール: 襖以外は変更禁止。引き手を必ず描画。出力は画像のみ。`;
        
        parts.push({ text: finalPrompt });
        parts.push({ inlineData: { mimeType: mimeType, data: imageBase64 } });
        parts.push({ inlineData: { mimeType: patternMimeType, data: patternBase64 } });
    } else {
        finalPrompt = `命令: 画像編集\n入力: 部屋の画像\n編集対象: 画像内の襖\n`;
        if (bColor) finalPrompt += `地色: 「${bColor}」\n`;
        if (pColor) finalPrompt += `紋の色: 「${pColor}」\n`;
        finalPrompt += `テーマ: 「${currentPrompt}」\n`;
        finalPrompt += `厳守ルール: 襖以外は変更禁止。引き手を必ず描画。出力は画像のみ。`;

        parts.push({ text: finalPrompt });
        parts.push({ inlineData: { mimeType: mimeType, data: imageBase64 } });
    }

    const payload = {
      contents: [{ parts }],
      generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
    };

    try {
      const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error(`APIエラー: ${response.status} ${response.statusText}`);
      const result = await response.json();
      console.log("API Response:", result);

      const candidate = result?.candidates?.[0];
      const base64Data = candidate?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;

      if (!base64Data) {
        const textPart = candidate?.content?.parts?.find((p: any) => p.text)?.text;
        if(textPart) {
            console.error("API returned text instead of an image:", textPart);
            throw new Error(`AIからエラーが返されました: ${textPart}`);
        }
        
        if (candidate?.finishReason === 'SAFETY') {
          throw new Error("画像の生成が安全上の理由でブロックされました。プロンプトや画像を変更して再度お試しください。");
        } else if (result.promptFeedback?.blockReason) {
          throw new Error(`画像の生成がブロックされました。理由: ${result.promptFeedback.blockReason}`);
        } else {
          throw new Error("生成された画像データが見つかりません。APIからの予期しない応答です。");
        }
      }
      setGeneratedImage(`data:image/png;base64,${base64Data}`);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "画像の生成に失敗しました。時間をおいて再度お試しください。");
    } finally {
        setIsLoading(false);
    }
  }, []);

  // 生成ボタンがクリックされたときのハンドラ
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!originalImageBase64 || !imageMimeType) {
      setError("まず画像をアップロードしてください。");
      return;
    }
    if (!prompt && !patternImageBase64) {
      setError("プロンプト（指示テキスト）を入力するか、紋様の画像をアップロードしてください。");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    generateImage(prompt, baseColor, patternColor, originalImageBase64, imageMimeType, patternImageBase64, patternImageMimeType);
  };
  
  const downloadImage = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    downloadImage(generatedImage, `fusuma-art-${Date.now()}.png`);
  };

  const handleSaveToGallery = () => {
    if (!generatedImage || gallery.some(item => item.generatedImage === generatedImage)) return;
    const newItem: GalleryItem = {
      id: Date.now(),
      prompt: patternImage ? `アップロード紋様 (地: ${baseColor || '指定なし'}, 紋: ${patternColor || '指定なし'})` : `地: ${baseColor || '指定なし'}, 紋: ${patternColor || '指定なし'}, 柄: ${prompt}`,
      generatedImage: generatedImage
    };
    setGallery(prevGallery => [newItem, ...prevGallery]);
  };

  const handleDeleteFromGallery = (id: number) => {
    setGallery(prevGallery => prevGallery.filter(item => item.id !== id));
  };


  return (
    <div 
      className="min-h-screen w-full text-[#3a3a3a] flex flex-col items-center font-sans p-4 sm:p-6 lg:p-8"
      style={{
        backgroundImage: `url('https://shosendo.fun/wp-content/uploads/2021/10/a447d205a0564bb239e5c4f763c27956-1-e1713443122864.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <img 
            src="https://shosendo.fun/wp-content/uploads/2024/04/6d23663d866b5985be52058a9d460965-e1758786239471.jpg" 
            alt="襖 デザインラボ ロゴ" 
            className="h-20 mx-auto mb-4 rounded-lg bg-white/50 p-1"
          />
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2 bg-white/50 rounded-lg py-1 px-4 inline-block">襖 デザインラボ ver.5.1</h1>
          <p className="text-lg text-gray-700 font-medium bg-white/50 rounded-lg py-1 px-4 inline-block mt-2">AIで襖のデザインを自由自在に</p>
        </header>

        <main className="w-full bg-white/95 rounded-2xl shadow-xl p-6 sm:p-8 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/2 flex flex-col gap-4">
              <div>
                <label className="text-lg font-semibold text-gray-700 mb-2 block">1. 襖の画像をアップロード</label>
                <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                  {originalImage ? (
                    <img src={originalImage} alt="アップロードされた襖" className="object-contain h-full w-full rounded-lg" />
                  ) : (
                    <div className="text-center text-gray-500"><UploadIcon /><span>クリックして画像を選択</span></div>
                  )}
                </div>
              </div>
              <div>
                <label className="text-lg font-semibold text-gray-700 mb-2 block">2. デザインを指示</label>
                <div className="grid grid-cols-2 gap-4 mb-2">
                    <div>
                        <label htmlFor="baseColor" className="text-sm font-semibold text-gray-700 mb-1 block">地色 (例: 藍色)</label>
                        <input type="text" id="baseColor" value={baseColor} onChange={(e) => setBaseColor(e.target.value)} placeholder="薄い桜色..." className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label htmlFor="patternColor" className="text-sm font-semibold text-gray-700 mb-1 block">紋の色 (例: 金色)</label>
                        <input type="text" id="patternColor" value={patternColor} onChange={(e) => setPatternColor(e.target.value)} placeholder="銀色の雲母..." className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
                
                <div>
                    <label htmlFor="patternImage" className="text-sm font-semibold text-gray-700 mb-1 block">
                        <span className="font-bold">優先:</span> 紋様の画像をアップロード
                    </label>
                    <div className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                        <input type="file" id="patternImage" accept="image/*" onChange={handlePatternImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                        {patternImage ? (
                            <img src={patternImage} alt="アップロードされた紋様" className="object-contain h-full w-full rounded-lg p-1" />
                        ) : (
                            <div className="text-center text-gray-500 text-xs"><UploadIcon /><span>クリックして紋様を選択</span></div>
                        )}
                    </div>
                </div>


                <div className="relative mt-2">
                    <textarea 
                        id="prompt" 
                        value={prompt} 
                        onChange={handlePromptChange} 
                        placeholder={patternImage ? "紋様の大きさや配置を指示..." : "または、紋様やテーマを入力..."}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none h-20 pr-24"
                    />
                    <button type="button" onClick={handleGeneratePrompt} disabled={isGeneratingPrompt || !!patternImage} className="absolute top-2 right-2 bg-gray-200 text-gray-700 rounded-lg px-2 py-1 text-sm hover:bg-gray-300 disabled:bg-gray-300 flex items-center">
                      {isGeneratingPrompt ? <><div className="animate-spin h-4 w-4 border-b-2 mr-2"/>提案中</> : <><LightbulbIcon />提案</>}
                    </button>
                </div>
                 <div className={`mt-2 ${patternImage ? 'hidden' : ''}`}>
                    <label className="text-sm font-semibold text-gray-600 mb-2 block">または、スタイルを選ぶ:</label>
                    <div className="flex flex-wrap gap-2">
                        {styleSuggestions.map((style) => (
                            <button type="button" key={style} onClick={() => setPrompt(style)} className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors">
                                {style}
                            </button>
                        ))}
                    </div>
                </div>
              </div>
              
              <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 ease-in-out shadow-md hover:shadow-lg flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed mt-auto">
                {isLoading ? (
                  <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>生成中...</>
                ) : (
                  <><SparklesIcon />襖をデザインする</>
                )}
              </button>
            </div>

            <div className="lg:w-1/2 flex flex-col">
              <h2 className="text-lg font-semibold text-gray-700 mb-2">3. 生成結果</h2>
              <div className="w-full flex-grow border-2 border-gray-200 rounded-lg flex items-center justify-center bg-gray-50 p-4 min-h-[30rem] overflow-hidden">
                {isLoading ? (
                  <div className="text-center"><LoadingSpinner /><p className="mt-4 text-gray-600">AIがデザインを考えています...</p></div>
                ) : error ? (
                  <div className="text-center text-red-600 bg-red-100 p-4 rounded-lg"><p>{error}</p></div>
                ) : generatedImage ? (
                   <img 
                    src={showOriginal ? originalImage : generatedImage} 
                    alt={showOriginal ? "元の襖" : "生成された襖のデザイン"} 
                    className="object-contain max-h-full max-w-full rounded-lg shadow-sm"
                  />
                ) : (
                  <div className="text-center text-gray-500"><p>ここに新しい襖のデザインが表示されます</p></div>
                )}
              </div>
              {generatedImage && !isLoading && (
                <div className="mt-4 flex flex-col sm:flex-row gap-4">
                   <button 
                    type="button" 
                    onMouseDown={() => setShowOriginal(true)}
                    onMouseUp={() => setShowOriginal(false)}
                    onTouchStart={() => setShowOriginal(true)}
                    onTouchEnd={() => setShowOriginal(false)}
                    className="flex-1 w-full bg-gray-700 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-300 ease-in-out flex items-center justify-center"
                  >
                    <EyeIcon />
                    オリジナルと比較
                  </button>
                  <button type="button" onClick={handleSaveToGallery} className="flex-1 w-full bg-gray-100 text-gray-800 border border-gray-300 py-3 px-6 rounded-lg font-semibold text-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-all duration-300 ease-in-out flex items-center justify-center">
                    <SaveIcon />ギャラリーに保存
                  </button>
                  <button type="button" onClick={handleDownload} className="flex-1 w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 ease-in-out flex items-center justify-center">
                    <DownloadIcon />ダウンロード
                  </button>
                </div>
              )}
            </div>
          </form>
        </main>

        {gallery.length > 0 && (
          <section className="w-full bg-white/95 rounded-2xl shadow-xl p-6 sm:p-8 mt-12 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">保存したデザイン</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {gallery.map(item => (
                <div key={item.id} className="border rounded-lg overflow-hidden shadow-md group relative">
                  <img src={item.generatedImage} alt={item.prompt} className="w-full h-48 object-cover" />
                  <div className="p-4"><p className="text-sm text-gray-600 truncate" title={item.prompt}>{item.prompt}</p></div>
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button onClick={() => downloadImage(item.generatedImage, `fusuma-art-${item.id}.png`)} className="text-white p-3 rounded-full bg-black bg-opacity-50 hover:bg-opacity-75" title="ダウンロード">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    </button>
                    <button onClick={() => handleDeleteFromGallery(item.id)} className="text-white p-3 rounded-full bg-black bg-opacity-75" title="削除">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

