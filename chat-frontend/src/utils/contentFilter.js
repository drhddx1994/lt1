// Content filter utility for frontend

// Mock keyword lists (in real app, these would come from API)
const keywordLists = {
  blacklist: ['赌博', '色情', '暴力', '毒品', '政治'],
  whitelist: ['白敬亭', '正能量', '学习', '工作'],
  sensitive: ['敏感词1', '敏感词2']
}

// Content filter class
class ContentFilter {
  constructor() {
    this.keywordLists = keywordLists
  }

  // Check if content contains blacklisted keywords
  checkBlacklist(content) {
    for (const keyword of this.keywordLists.blacklist) {
      if (content.includes(keyword)) {
        return {
          detected: true,
          keyword: keyword,
          type: 'blacklist'
        }
      }
    }
    return { detected: false }
  }

  // Check if content is in whitelist
  checkWhitelist(content) {
    for (const keyword of this.keywordLists.whitelist) {
      if (content.includes(keyword)) {
        return {
          detected: true,
          keyword: keyword,
          type: 'whitelist'
        }
      }
    }
    return { detected: false }
  }

  // Check for sensitive content
  checkSensitive(content) {
    for (const keyword of this.keywordLists.sensitive) {
      if (content.includes(keyword)) {
        return {
          detected: true,
          keyword: keyword,
          type: 'sensitive'
        }
      }
    }
    return { detected: false }
  }

  // Main filter function
  filterContent(content) {
    // First check whitelist (highest priority)
    const whitelistCheck = this.checkWhitelist(content)
    if (whitelistCheck.detected) {
      return {
        allowed: true,
        reason: 'whitelist',
        message: '内容通过白名单审核'
      }
    }

    // Check blacklist
    const blacklistCheck = this.checkBlacklist(content)
    if (blacklistCheck.detected) {
      return {
        allowed: false,
        reason: 'blacklist',
        message: `包含违禁内容: ${blacklistCheck.keyword}`,
        action: 'block'
      }
    }

    // Check sensitive content
    const sensitiveCheck = this.checkSensitive(content)
    if (sensitiveCheck.detected) {
      return {
        allowed: true,
        reason: 'sensitive',
        message: '内容包含敏感词，已自动过滤',
        action: 'replace',
        filteredContent: this.replaceSensitive(content)
      }
    }

    // Content is safe
    return {
      allowed: true,
      reason: 'safe',
      message: '内容安全'
    }
  }

  // Replace sensitive words with asterisks
  replaceSensitive(content) {
    let filteredContent = content
    for (const keyword of this.keywordLists.sensitive) {
      const regex = new RegExp(keyword, 'g')
      const replacement = '*'.repeat(keyword.length)
      filteredContent = filteredContent.replace(regex, replacement)
    }
    return filteredContent
  }

  // Calculate similarity between two strings (for threshold-based filtering)
  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2
    const shorter = str1.length > str2.length ? str2 : str1
    const longerLength = longer.length
    
    if (longerLength === 0) return 1.0
    
    return (longerLength - this.editDistance(longer, shorter)) / parseFloat(longerLength)
  }

  // Calculate edit distance between two strings
  editDistance(str1, str2) {
    const matrix = []
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i]
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1]
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          )
        }
      }
    }
    
    return matrix[str2.length][str1.length]
  }

  // Check content with similarity threshold
  checkSimilarity(content, threshold = 0.8) {
    for (const keyword of this.keywordLists.blacklist) {
      const similarity = this.calculateSimilarity(content, keyword)
      if (similarity >= threshold) {
        return {
          detected: true,
          keyword: keyword,
          similarity: similarity,
          type: 'similarity'
        }
      }
    }
    return { detected: false }
  }
}

export default new ContentFilter()