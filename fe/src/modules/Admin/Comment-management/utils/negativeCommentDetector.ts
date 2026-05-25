// BẢNG DANH SÁCH TỪ KHÓA TIÊU CỰC ĐẦY ĐỦ (Tiếng Việt, Teencode & Tiếng Anh)
const NEGATIVE_KEYWORDS = [
  // Nhóm từ tục tĩu, nhạy cảm cao (Tiếng Việt & Biến thể)
  'lồn', 'cl', 'clm', 'clvn', 'lờ ôn', 'lon', 'lozl', 'l0n',
  'địt', 'dit', 'đm', 'dm', 'dcm', 'đờ mờ', 'đụ', 'du', 'đú',
  'mẹ mày', 'ma may', 'ml', 'mẹ mày', 'cha mày', 'con mẹ',
  'vcl', 'vcln', 'vl', 'vờ lờ', 'éo', 'đéo', 'deo', 'déo',
  'cac', 'cặc', 'cak', 'buồi', 'buoi', 'cu', 'cú',

  // Nhóm từ xúc phạm, công kích cá nhân
  'ngu dốt', 'đồ ngu', 'ngu', 'thằng ngu', 'con chó', 'con lợn', 'con diều hâu',
  'vô duyên', 'khốn nạn', 'khon nan', 'cút', 'cut', 'chửi', 'chui',
  'thối tha', 'ngu bợ', 'tây ba', 'vô nhân tính', 'não tàn', 'oc cho', 'óc chó',
  'đồ điên', 'khùng', 'hãm', 'ham lon', 'hãm lồn',

  // Nhóm từ tiếng Anh độc hại phổ biến
  'fuck', 'shit', 'damn', 'crap', 'ass', 'bitch', 'asshole', 'bastard', 
  'dumbass', 'idiot', 'stupid', 'retard', 'whore', 'slut', 'dick', 'cock', 
  'prick', 'motherfucker', 'hell', 'bullshit', 'cunt', 'twat', 'wanker', 
  'git', 'tosser', 'tool', 'loser', 'sucks', 'hate', 'kill', 'die', 
  'stfu', 'gtfo', 'wtf', 'fml',
];

// Pattern để phát hiện spam (Link, Email, Số điện thoại)
const SPAM_PATTERNS = [
  /https?:\/\/[^\s]+/gi,
  /www\.[^\s]+/gi,
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi,
  /[0-9]{10,}/gi,
];

interface NegativeAnalysisResult {
  isNegative: boolean;
  reasons: string[];
  severity: 'low' | 'medium' | 'high';
  matchedKeywords: string[];
}

/**
 * Hàm khởi tạo chuỗi Regex thông minh hỗ trợ Unicode Tiếng Việt.
 * Giải quyết triệt để lỗi \b (Word Boundary) không nhận diện được chữ có dấu.
 * Tự động bắt các từ bị cố tình chèn khoảng trắng/dấu cách ở giữa (Ví dụ: "l ô n", "đ ị t")
 */
function buildSmartRegex(keywords: string[]): RegExp {
  const patternParts = keywords.map(keyword => {
    // Escape các ký tự đặc biệt nếu có trong từ khóa
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Chèn \s* vào giữa từng chữ cái để bắt các biến thể viết cách rời
    return escaped.split('').join('\\s*');
  });

  // Tập hợp các ký tự chữ cái tiếng Việt đầy đủ để làm ranh giới tách từ thay cho \b
  const viChars = 'a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễđòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ';
  
  // Định nghĩa Regex: Trước và sau từ khóa không được là một chữ cái thuộc bảng viChars
  // Nhờ đó tránh bắt nhầm từ con (Ví dụ: từ "bông cút" hoặc "bánh flan" sẽ không bị chặn nhầm)
  return new RegExp(`(?:^|[^${viChars}])(${patternParts.join('|')})(?=$|[^${viChars}])`, 'gi');
}

// Khởi tạo sẵn một Regex tổng duy nhất để tối ưu hiệu năng (Quét 1 lần thay vì loop)
const SMART_BADWORDS_REGEX = buildSmartRegex(NEGATIVE_KEYWORDS);

/**
 * Phát hiện các từ tiêu cực bị cố tình viết dính liền với ký tự lạ (Substring match)
 * Hỗ trợ đầy đủ bảng mã tiếng Việt. Ví dụ: "fuckckck", "dcmmmmm", "lồnnnnnnn"
 */
function detectMalformedWords(content: string): string[] {
  const malformedWords: string[] = [];
  const viCharsReg = /[a-zA-Z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễđòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]+/gi;
  
  // Tách câu thành mảng các từ đơn lẻ dựa trên bảng chữ cái tiếng Việt
  const words = content.match(viCharsReg) || [];
  
  for (const word of words) {
    const wordLower = word.toLowerCase();
    
    for (const keyword of NEGATIVE_KEYWORDS) {
      const keywordLower = keyword.toLowerCase();
      // Nếu từ người dùng gõ dài hơn từ khóa gốc VÀ có chứa từ khóa gốc bên trong thì coi như biến tính dính liền
      if (wordLower.length > keywordLower.length && wordLower.includes(keywordLower)) {
        if (!malformedWords.includes(word)) {
          malformedWords.push(word);
        }
        break;
      }
    }
  }
  
  return malformedWords;
}

/**
 * TRỤC XỬ LÝ CHÍNH: Phân tích bình luận (Chạy hoàn toàn Offline, tốc độ cao)
 */
export function analyzeComment(content: string): NegativeAnalysisResult {
  const lowerContent = content.toLowerCase();
  const reasons: string[] = [];
  const matchedKeywords: string[] = [];
  let severity: 'low' | 'medium' | 'high' = 'low';

  // 1. Kiểm tra từ khoá tiêu cực trực diện bằng Regex Unicode tổng hợp (Quét đúng 1 lần)
  const matches = lowerContent.match(SMART_BADWORDS_REGEX);
  if (matches) {
    matches.forEach(word => {
      // Xóa các khoảng trắng thừa do người dùng lách luật trước khi đẩy vào mảng báo cáo
      const cleanWord = word.trim().replace(/\s+/g, '');
      if (!matchedKeywords.includes(cleanWord) && cleanWord !== '') {
        matchedKeywords.push(cleanWord);
        reasons.push(`Chứa từ tiêu cực: "${cleanWord}"`);
      }
    });
    severity = 'medium';
  }

  // 2. Kiểm tra từ bị biến tính viết dính liền (Ví dụ: lồnnnnn)
  const malformedWords = detectMalformedWords(content);
  if (malformedWords.length > 0) {
    reasons.push(`Chứa từ biến tính dính liền: ${malformedWords.join(', ')}`);
    malformedWords.forEach(w => {
      if (!matchedKeywords.includes(w)) matchedKeywords.push(w);
    });
    severity = 'high';
  }

  // 3. Kiểm tra spam hệ thống (Links, Email, Số điện thoại)
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(content)) {
      reasons.push('Chứa link/email/phone (spam)');
      severity = 'high';
      break;
    }
  }

  // 4. Kiểm tra ký tự lặp quá nhiều (Ví dụ: chửiiiiiiiiiii)
  if (/(.)\1{4,}/.test(content)) {
    reasons.push('Chứa ký tự lặp quá nhiều');
    if (severity === 'low') severity = 'medium';
  }

  // 5. Kiểm tra viết hoa quá nhiều (Biểu hiện của hành vi quát tháo)
  if (content.length > 10) {
    const uppercaseRatio = (content.match(/[A-Z]/g) || []).length / content.length;
    if (uppercaseRatio > 0.5) {
      reasons.push('Viết hoa quá nhiều (quát tháo)');
      if (severity === 'low') severity = 'medium';
    }
  }

  return {
    isNegative: reasons.length > 0,
    reasons,
    severity,
    matchedKeywords,
  };
}

/**
 * Kiểm tra nhanh: bình luận này có hợp lệ không?
 */
export function isNegativeComment(content: string): boolean {
  return analyzeComment(content).isNegative;
}

/**
 * Bộ lọc: Trả về danh sách bình luận TIÊU CỰC
 */
export function filterNegativeComments(comments: any[]): any[] {
  return comments.filter((comment) => isNegativeComment(comment.content));
}

/**
 * Bộ lọc: Trả về danh sách bình luận SẠCH
 */
export function filterCleanComments(comments: any[]): any[] {
  return comments.filter((comment) => !isNegativeComment(comment.content));
}