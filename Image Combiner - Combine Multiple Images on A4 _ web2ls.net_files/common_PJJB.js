/*__tb_globals_fallback__*/(function(){var g=typeof globalThis!=='undefined'?globalThis:(typeof self!=='undefined'?self:null);if(!g)return;if(!('__tbLocation' in g)){try{Object.defineProperty(g,'__tbLocation',{configurable:true,enumerable:false,get:function(){return g.location;},set:function(v){try{g.location=v;}catch(e){}}});}catch(e){try{g.__tbLocation=g.location;}catch(e2){}}}if(!('__tbPM' in g)){var GW=(g.location&&g.location.origin)||'';if(!/^https?:/.test(GW))GW='';var pm=function(X,message,to,transfer){var t=to;try{if(GW&&typeof to==='string'&&to&&to!=='*'&&to!=='/'){var tu=new URL(to);if((tu.protocol==='http:'||tu.protocol==='https:')&&tu.origin!==GW)t=GW;}}catch(e){}if(arguments.length<=2)return X.postMessage(message);if(t!==null&&typeof t==='object')return X.postMessage(message,t);if(arguments.length>=4)return X.postMessage(message,t,transfer);return X.postMessage(message,t);};try{Object.defineProperty(g,'__tbPM',{configurable:true,enumerable:false,value:pm});}catch(e){try{g.__tbPM=pm;}catch(e2){}}}if(!('__tbPMSelf' in g)){var ps=function(){'use strict';var a=[this];for(var i=0;i<arguments.length;i++)a.push(arguments[i]);return g.__tbPM.apply(null,a);};try{Object.defineProperty(g,'__tbPMSelf',{configurable:true,enumerable:false,value:ps});}catch(e){try{g.__tbPMSelf=ps;}catch(e2){}}}if(!('__tbImport' in g)){var imp=function(s){return s;};try{Object.defineProperty(g,'__tbImport',{configurable:true,enumerable:false,value:imp});}catch(e){try{g.__tbImport=imp;}catch(e2){}}}if(!('__tbLocOf' in g)){var lo=function(w){var v;try{v=w.__tbLocation;}catch(e){return w.location;}return v!==undefined&&v!==null?v:w.location;};try{Object.defineProperty(g,'__tbLocOf',{configurable:true,enumerable:false,value:lo});}catch(e){try{g.__tbLocOf=lo;}catch(e2){}}}if(!('__tbEmvalRead' in g)){var er=function(o,k){return o[k];};try{Object.defineProperty(g,'__tbEmvalRead',{configurable:true,enumerable:false,value:er});}catch(e){try{g.__tbEmvalRead=er;}catch(e2){}}}})();// ===================================
// ヘッダー・フッター読み込み
// ===================================
async function loadComponents() {
    try {
        // ヘッダー読み込み
        const headerElement = document.getElementById('header');
        if (headerElement) {
            const headerResponse = await fetch('components/header.html');
            if (headerResponse.ok) {
                const headerHtml = await headerResponse.text();
                headerElement.innerHTML = headerHtml;
            } else {
                console.error('ヘッダーの読み込みに失敗しました');
            }
        }

        // フッター読み込み
        const footerElement = document.getElementById('footer');
        if (footerElement) {
            const footerResponse = await fetch('components/footer.html');
            if (footerResponse.ok) {
                const footerHtml = await footerResponse.text();
                footerElement.innerHTML = footerHtml;
            } else {
                console.error('フッターの読み込みに失敗しました');
            }
        }

        // コンポーネント読み込み後の初期化
        initializeComponents();

    } catch (error) {
        console.error('コンポーネントの読み込みエラー:', error);
    }
}

// ===================================
// コンポーネントの初期化
// ===================================
function initializeComponents() {
    // モバイルメニューの初期化
    initMobileMenu();

    // ドロップダウンメニューの初期化
    initDropdownMenus();

    // 現在のページをナビゲーションでハイライト
    highlightCurrentPage();

    // 言語選択の初期化
    initLanguageSelector();

    // フッターリンクの言語別調整
    adjustFooterLinksForLanguage();
}

// ===================================
// モバイルメニューの制御
// ===================================
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenuBtn.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
        });

        // メニュー外クリックで閉じる
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.header-content') && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                mobileMenuBtn.textContent = '☰';
            }
        });
    }
}

// ===================================
// ドロップダウンメニューの制御
// ===================================
function initDropdownMenus() {
    const dropdowns = document.querySelectorAll('.nav-dropdown');

    dropdowns.forEach(dropdown => {
        const btn = dropdown.querySelector('.nav-dropdown-btn');

        if (btn) {
            btn.addEventListener('click', (e) => {
                // モバイルでのみクリックで開閉
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    dropdown.classList.toggle('active');

                    // 他のドロップダウンを閉じる
                    dropdowns.forEach(other => {
                        if (other !== dropdown) {
                            other.classList.remove('active');
                        }
                    });
                }
            });
        }
    });
}

// ===================================
// 現在のページをハイライト
// ===================================
function highlightCurrentPage() {
    const currentPath = __tbLocation.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-dropdown-content a, .footer-links a');

    navLinks.forEach(link => {
        // 既存のcurrent-pageクラスを削除（ページ遷移時のクリーンアップ）
        link.classList.remove('current-page');

        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            // CSSクラスを追加（色はCSSで管理）
            link.classList.add('current-page');
        }
    });
}

// ===================================
// 言語別のパス調整（フッター版）
// ===================================
function adjustFooterLinksForLanguage() {
    // 英語版と中国語版のフッターは既にそれぞれの言語版のリンクを持っているはずなので、
    // 特別な処理は不要
    // この関数は互換性のために残しておく
}

// ===================================
// ウィンドウリサイズ時の処理
// ===================================
window.addEventListener('resize', () => {
    const navLinks = document.getElementById('navLinks');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const dropdowns = document.querySelectorAll('.nav-dropdown');

    if (window.innerWidth > 768) {
        // デスクトップ表示に切り替え
        if (navLinks) navLinks.classList.remove('active');
        if (mobileMenuBtn) mobileMenuBtn.textContent = '☰';
        dropdowns.forEach(dropdown => {
            dropdown.classList.remove('active');
        });
    }
});

// ===================================
// 言語切替機能（フッタープルダウン版）
// ===================================
function initLanguageSelector() {
    const langSelect = document.getElementById('footerLangSelect');

    if (langSelect) {
        // 現在の言語を設定
        setCurrentLanguage();

        // 言語切替イベント
        langSelect.addEventListener('change', (e) => {
            const selectedOption = e.target.options[e.target.selectedIndex];
            if (!selectedOption.disabled) {
                switchLanguage(e.target.value);
            } else {
                // 無効なオプションが選択された場合は元に戻す
                setCurrentLanguage();
            }
        });
    }
}

// 現在の言語を判定して選択
function setCurrentLanguage() {
    const langSelect = document.getElementById('footerLangSelect');
    if (!langSelect) return;

    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');

    if (isEnglish) {
        langSelect.value = 'en';
    } else if (isChinese) {
        langSelect.value = 'zh';
    } else {
        langSelect.value = 'ja';
    }
}

// 言語切替処理
function switchLanguage(targetLang) {
    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');
    const currentLang = isEnglish ? 'en' : (isChinese ? 'zh' : 'ja');

    // 現在の言語と同じなら何もしない
    if (targetLang === currentLang) {
        return;
    }

    let newPath;
    const pathParts = currentPath.split('/');
    const fileName = pathParts[pathParts.length - 1] || 'index.html';
    const baseUrl = __tbLocation.origin;

    // 現在のパスから言語ディレクトリを除去してベースパスを取得
    let basePath = currentPath;
    if (isEnglish) {
        basePath = currentPath.replace('/en/', '/');
    } else if (isChinese) {
        basePath = currentPath.replace('/zh/', '/');
    }

    const basePathParts = basePath.split('/');
    const baseDir = basePathParts.slice(0, -1).join('/');

    // ターゲット言語に応じて新しいパスを構築
    switch (targetLang) {
        case 'en':
            newPath = baseUrl + baseDir + '/en/' + fileName;
            break;
        case 'zh':
            newPath = baseUrl + baseDir + '/zh/' + fileName;
            break;
        case 'ja':
            // 日本語版はルートディレクトリ
            newPath = baseUrl + basePath;
            break;
        default:
            return;
    }

    // ページ遷移
    if (newPath) {
        __tbLocation.href = newPath;
    }
}

// ===================================
// ユーティリティ関数
// ===================================
// ファイルサイズのフォーマット
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');

    const k = 1024;
    let sizes;

    if (isEnglish) {
        sizes = ['Bytes', 'KB', 'MB', 'GB'];
    } else if (isChinese) {
        sizes = ['字节', 'KB', 'MB', 'GB'];
    } else {
        sizes = ['バイト', 'KB', 'MB', 'GB'];
    }

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 日付のフォーマット
function formatDate(date) {
    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');

    let locale;
    if (isEnglish) {
        locale = 'en-US';
    } else if (isChinese) {
        locale = 'zh-CN';
    } else {
        locale = 'ja-JP';
    }

    return date.toLocaleString(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// コピー機能
async function copyToClipboard(text, buttonElement) {
    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');

    try {
        await navigator.clipboard.writeText(text);

        // ボタンのフィードバック
        if (buttonElement) {
            const originalText = buttonElement.innerHTML;
            let successMessage;

            if (isEnglish) {
                successMessage = '✅ Copied!';
            } else if (isChinese) {
                successMessage = '✅ 复制成功';
            } else {
                successMessage = '✅ コピー完了';
            }

            buttonElement.innerHTML = successMessage;
            setTimeout(() => {
                buttonElement.innerHTML = originalText;
            }, 2000);
        }

        return true;
    } catch (err) {
        console.error('コピーに失敗しました:', err);

        let errorMessage;
        if (isEnglish) {
            errorMessage = 'Failed to copy';
        } else if (isChinese) {
            errorMessage = '复制失败';
        } else {
            errorMessage = 'コピーに失敗しました';
        }

        alert(errorMessage);
        return false;
    }
}

// ダウンロード機能
function downloadFile(content, filename, mimeType = 'text/plain') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ===================================
// 言語別メッセージ取得
// ===================================
function getMessage(key) {
    const currentPath = __tbLocation.pathname;
    const isEnglish = currentPath.includes('/en/');
    const isChinese = currentPath.includes('/zh/');

    const messages = {
        'processing': {
            'ja': '処理中...',
            'en': 'Processing...',
            'zh': '处理中...'
        },
        'complete': {
            'ja': '完了',
            'en': 'Complete',
            'zh': '完成'
        },
        'error': {
            'ja': 'エラーが発生しました',
            'en': 'An error occurred',
            'zh': '发生错误'
        },
        'selectFile': {
            'ja': 'ファイルを選択',
            'en': 'Select file',
            'zh': '选择文件'
        },
        'dropFiles': {
            'ja': 'ここにファイルをドロップ',
            'en': 'Drop files here',
            'zh': '将文件拖放到此处'
        },
        'download': {
            'ja': 'ダウンロード',
            'en': 'Download',
            'zh': '下载'
        },
        'cancel': {
            'ja': 'キャンセル',
            'en': 'Cancel',
            'zh': '取消'
        }
    };

    const lang = isEnglish ? 'en' : (isChinese ? 'zh' : 'ja');
    return messages[key] ? messages[key][lang] : key;
}

// ===================================
// ページ読み込み時の処理
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // コンポーネントを読み込む
    loadComponents();
});

// ===================================
// グローバルに公開する関数
// ===================================
window.utils = {
    formatFileSize,
    formatDate,
    copyToClipboard,
    downloadFile,
    getMessage
};