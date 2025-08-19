// src/services/battleService.js - 몬스터 상세 정보 지원 개선
class BattleService {
  constructor() {
    this.baseURL = 'http://localhost:8090/testgame';
  }

  // HTTP 요청 메서드 (JSON 파싱 오류 해결)
  async request(url, options = {}) {
    try {
      console.log(`🌐 요청: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        mode: 'cors'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // JSON 파싱 오류 해결: 응답이 JSON인지 확인
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // JSON이 아닌 경우 텍스트로 받기
        const textData = await response.text();
        console.log(`📝 텍스트 응답: ${textData}`);
        
        // 텍스트 응답을 JSON 형태로 변환
        data = {
          success: true,
          message: textData,
          timestamp: new Date().toISOString()
        };
      }

      console.log(`✅ 응답 성공: ${url}`, data);
      return data;

    } catch (error) {
      console.error(`❌ 요청 실패: ${url}`, error);
      throw error;
    }
  }

  // 연결 테스트 (텍스트 응답 처리)
  async testConnection() {
    try {
      const data = await this.request(`${this.baseURL}/api/test`);
      return {
        success: true,
        data: data,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  // 전투 시작 (몬스터 상세 정보 포함)
  async startBattle(playerID) {
    try {
      const data = await this.request(`${this.baseURL}/battle/start?PlayerID=${encodeURIComponent(playerID)}`, {
        method: 'POST'
      });

      console.log('🎮 전투 시작 응답 데이터:', data);

      // STS 응답 데이터 정규화 (몬스터 상세 정보 포함)
      return {
        stage: data?.stage || 'battleReady',
        battleStatus: {
          playerHp: this.safeGetNumber(data, ['battleStatus', 'playerHp'], 100),
          playerMaxHp: this.safeGetNumber(data, ['battleStatus', 'playerMaxHp'], 100),
          currentTurn: this.safeGetNumber(data, ['battleStatus', 'currentTurn'], 1),
          needsPlayerInput: this.safeGetBoolean(data, ['battleStatus', 'needsPlayerInput'], true),
          aliveMonsters: this.safeGetArray(data, ['battleStatus', 'aliveMonsters'], []),
          monsterDetails: this.safeGetArray(data, ['battleStatus', 'monsterDetails'], []) // 몬스터 상세 정보
        },
        initResult: data?.initResult || {},
        error: data?.error || null
      };
    } catch (error) {
      throw {
        error: true,
        message: `전투 시작 실패: ${error.message}`,
        timestamp: new Date().toISOString()
      };
    }
  }

  // 전투 실행 (상세 로그와 몬스터 정보 포함)
  async executeBattle(playerID, skillID, targetIndex = 0) {
    try {
      const url = `${this.baseURL}/battle/battle?PlayerID=${encodeURIComponent(playerID)}&SkillID=${encodeURIComponent(skillID)}&targetIndex=${targetIndex}`;
      console.log('🎯 전투 실행 요청:', { playerID, skillID, targetIndex });
      
      const data = await this.request(url, { method: 'POST' });
      
      console.log('⚔️ 전투 실행 응답:', data);

      // STS 응답 데이터 정규화 (상세 정보 포함)
      return {
        stage: data?.stage || 'battleContinue',
        battleResult: {
          damage: this.safeGetNumber(data, ['battleResult', 'damage'], 0),
          isHit: this.safeGetBoolean(data, ['battleResult', 'isHit'], false),
          isDefeated: this.safeGetBoolean(data, ['battleResult', 'isDefeated'], false),
          battleLog: this.safeGetArray(data, ['battleResult', 'battleLog'], [])
        },
        updateStatus: {
          playerHp: this.safeGetNumber(data, ['updateStatus', 'playerHp'], 0),
          playerMaxHp: this.safeGetNumber(data, ['updateStatus', 'playerMaxHp'], 100),
          currentTurn: this.safeGetNumber(data, ['updateStatus', 'currentTurn'], 1),
          needsPlayerInput: this.safeGetBoolean(data, ['updateStatus', 'needsPlayerInput'], true),
          aliveMonsters: this.safeGetArray(data, ['updateStatus', 'aliveMonsters'], []),
          monsterDetails: this.safeGetArray(data, ['updateStatus', 'monsterDetails'], []) // 몬스터 상세 정보
        },
        battleEnded: this.safeGetBoolean(data, ['battleEnded'], false),
        error: data?.error || null
      };
    } catch (error) {
      throw {
        error: true,
        message: `전투 실행 실패: ${error.message}`,
        timestamp: new Date().toISOString()
      };
    }
  }

  // 전투 상태 조회 (몬스터 상세 정보 포함)
  async getBattleStatus(playerID) {
    try {
      const data = await this.request(`${this.baseURL}/battle/status?PlayerID=${encodeURIComponent(playerID)}`);
      
      console.log('📊 전투 상태 응답:', data);

      // STS 응답 데이터 정규화 (몬스터 상세 정보 포함)
      return {
        playerHp: this.safeGetNumber(data, ['playerHp'], 0),
        playerMaxHp: this.safeGetNumber(data, ['playerMaxHp'], 100),
        currentTurn: this.safeGetNumber(data, ['currentTurn'], 1),
        needsPlayerInput: this.safeGetBoolean(data, ['needsPlayerInput'], true),
        aliveMonsters: this.safeGetArray(data, ['aliveMonsters'], []),
        monsterDetails: this.safeGetArray(data, ['monsterDetails'], []), // 중요: 몬스터 상세 정보!
        isFinished: this.safeGetBoolean(data, ['isFinished'], false),
        error: data?.error || null
      };
    } catch (error) {
      throw {
        error: true,
        message: `상태 조회 실패: ${error.message}`,
        timestamp: new Date().toISOString()
      };
    }
  }

  // 전투 종료
  async endBattle(playerID) {
    try {
      const data = await this.request(`${this.baseURL}/battle/end?PlayerID=${encodeURIComponent(playerID)}`, {
        method: 'POST'
      });

      return {
        battleResult: data?.battleResult || 'unknown',
        message: data?.message || '전투 종료',
        error: data?.error || null
      };
    } catch (error) {
      throw {
        error: true,
        message: `전투 종료 실패: ${error.message}`,
        timestamp: new Date().toISOString()
      };
    }
  }

  // 안전한 데이터 접근 헬퍼 메서드들
  safeGetNumber(obj, path, defaultValue = 0) {
    try {
      let value = obj;
      for (const key of path) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key];
        } else {
          return defaultValue;
        }
      }
      return typeof value === 'number' ? value : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  safeGetBoolean(obj, path, defaultValue = false) {
    try {
      let value = obj;
      for (const key of path) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key];
        } else {
          return defaultValue;
        }
      }
      return typeof value === 'boolean' ? value : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  safeGetArray(obj, path, defaultValue = []) {
    try {
      let value = obj;
      for (const key of path) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key];
        } else {
          return defaultValue;
        }
      }
      return Array.isArray(value) ? value : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  safeGetString(obj, path, defaultValue = '') {
    try {
      let value = obj;
      for (const key of path) {
        if (value && typeof value === 'object' && key in value) {
          value = value[key];
        } else {
          return defaultValue;
        }
      }
      return typeof value === 'string' ? value : defaultValue;
    } catch {
      return defaultValue;
    }
  }
}

// 싱글톤 인스턴스로 export
export default new BattleService();