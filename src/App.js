// src/App.js - React Hook 의존성 문제 완전 해결
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import CardBattleGame from './battlescreen/CardBattleGame';
import BattleService from './services/battleService';
import './App.css';

function App() {
  const [selectedCharacter, setSelectedCharacter] = useState({
    playerID: 'TEST_PLAYER',
    name: '테스트 전사',
    hp: 100,
    maxHp: 100,
    attack: 20,
    luck: 8
  });

  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [errorMessage, setErrorMessage] = useState('');

  // 🔧 핵심 수정: useRef로 중복 실행 방지
  const isInitialized = useRef(false);
  const connectionTested = useRef(false);

  // 🔧 핵심 수정: 캐릭터 데이터를 useMemo로 안정화
  const characterData = useMemo(() => ({
    'TEST_PLAYER': { name: '테스트 전사', hp: 100, attack: 20, luck: 8 },
    'PLAYER_war': { name: '전사', hp: 100, attack: 20, luck: 8 },
    'PLAYER_rog': { name: '도적', hp: 90, attack: 18, luck: 15 },
    'PLAYER_mag': { name: '마법사', hp: 80, attack: 25, luck: 12 }
  }), []);

  // 🔧 핵심 수정: 앱 초기화 함수 제거 (직접 useEffect에서 실행)
  // initApp 함수 제거하여 의존성 경고 완전 해결

  // 🔧 핵심 수정: 앱 초기화 (한 번만 실행)
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      console.log('🚀 App 컴포넌트 최초 초기화');
      
      // 직접 실행하여 의존성 경고 제거
      const runInit = async () => {
        if (connectionTested.current) {
          console.log('⏸️ 이미 연결 테스트 완료됨, 중단');
          return;
        }

        try {
          connectionTested.current = true;
          setConnectionStatus('connecting');
          setErrorMessage('');
          
          console.log('🔗 백엔드 연결 테스트 시작...');
          const result = await BattleService.testConnection();
          
          setConnectionStatus('connected');
          console.log('✅ 백엔드 연결 성공:', result);
          
        } catch (error) {
          setConnectionStatus('error');
          setErrorMessage(error.message || '연결 실패');
          console.error('❌ 백엔드 연결 실패:', error);
          
          connectionTested.current = false;
        }
      };
      
      runInit();
    }
  }, []);

  // 🔧 수정: 캐릭터 변경 함수 (안정화)
  const handleCharacterChange = useCallback((playerID) => {
    const character = characterData[playerID];
    if (character) {
      setSelectedCharacter(prev => {
        // 실제로 변경된 경우에만 상태 업데이트
        if (prev.playerID !== playerID) {
          console.log('🔄 캐릭터 변경:', prev.name, '→', character.name);
          return {
            playerID,
            ...character,
            maxHp: character.hp
          };
        }
        return prev;
      });
    }
  }, [characterData]);

  // 🔧 수정: 전투 종료 핸들러 추가 (useCallback으로 안정화)
  const handleBattleEnd = useCallback((result) => {
    console.log('⚔️ 전투 종료:', result);
    alert(result === 'victory' ? '🏆 승리!' : '💀 패배!');
  }, []);

  // 🔧 수정: 재연결 함수 (직접 실행으로 의존성 제거)
  const handleReconnect = useCallback(() => {
    console.log('🔄 재연결 시도');
    connectionTested.current = false;
    
    // 직접 실행하여 의존성 경고 제거
    const runReconnect = async () => {
      try {
        connectionTested.current = true;
        setConnectionStatus('connecting');
        setErrorMessage('');
        
        console.log('🔗 백엔드 연결 테스트 시작...');
        const result = await BattleService.testConnection();
        
        setConnectionStatus('connected');
        console.log('✅ 백엔드 연결 성공:', result);
        
      } catch (error) {
        setConnectionStatus('error');
        setErrorMessage(error.message || '연결 실패');
        console.error('❌ 백엔드 연결 실패:', error);
        
        connectionTested.current = false;
      }
    };
    
    runReconnect();
  }, []);

  // 🔧 수정: 새로고침 함수
  const handleRefresh = useCallback(() => {
    console.log('🔄 페이지 새로고침');
    window.location.reload();
  }, []);

  // 연결 중 화면
  if (connectionStatus === 'connecting') {
    return (
      <div className="App" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#1a0f08', color: 'white',
        flexDirection: 'column', gap: '20px'
      }}>
        <h2>🔄 백엔드 연결 중...</h2>
        <p>Spring MVC 서버 연결을 확인하고 있습니다</p>
        <div style={{ fontSize: '14px', opacity: 0.7 }}>
          URL: http://localhost:8090/testgame
        </div>
      </div>
    );
  }

  // 연결 실패 화면
  if (connectionStatus === 'error') {
    return (
      <div className="App" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: '#1a0f08', color: 'white',
        flexDirection: 'column', gap: '20px'
      }}>
        <h2>❌ 백엔드 연결 실패</h2>
        <p>Spring MVC 서버가 실행 중인지 확인하세요</p>
        <div style={{ 
          background: 'rgba(239,68,68,0.2)', 
          border: '1px solid #ef4444',
          padding: '10px', 
          borderRadius: '5px',
          fontSize: '14px',
          maxWidth: '600px',
          wordBreak: 'break-word'
        }}>
          <strong>오류 세부사항:</strong><br />
          {errorMessage}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={handleReconnect}
            style={{ 
              padding: '10px 20px', 
              fontSize: '1rem', 
              cursor: 'pointer',
              background: '#4a9eff',
              color: 'white',
              border: 'none',
              borderRadius: '5px'
            }}
          >
            다시 연결
          </button>
          <button 
            onClick={handleRefresh}
            style={{ 
              padding: '10px 20px', 
              fontSize: '1rem', 
              cursor: 'pointer',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '5px'
            }}
          >
            새로고침
          </button>
        </div>
        <div style={{ fontSize: '12px', opacity: 0.7, textAlign: 'center' }}>
          <div>💡 해결 방법:</div>
          <div>1. Spring MVC 서버가 localhost:8090에서 실행 중인지 확인</div>
          <div>2. CORS 설정이 올바른지 확인</div>
          <div>3. 방화벽 설정 확인</div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {/* 캐릭터 정보 표시 */}
      <div style={{
        position: 'fixed', top: '10px', left: '10px', zIndex: 1000,
        background: 'rgba(0,0,0,0.8)', color: 'white', padding: '10px',
        borderRadius: '8px', fontSize: '12px', border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '5px', color: '#4a9eff' }}>
          🎮 현재 캐릭터
        </div>
        <div><strong>이름:</strong> {selectedCharacter.name}</div>
        <div><strong>ID:</strong> {selectedCharacter.playerID}</div>
        <div><strong>HP:</strong> {selectedCharacter.hp}/{selectedCharacter.maxHp}</div>
        <div><strong>공격력:</strong> {selectedCharacter.attack}</div>
        <div><strong>행운:</strong> {selectedCharacter.luck}</div>
      </div>

      {/* 캐릭터 선택 버튼 */}
      <div style={{
        position: 'fixed', bottom: '10px', left: '10px', zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: '8px'
      }}>
        <div style={{
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '8px',
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          캐릭터 선택
        </div>
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          {Object.entries(characterData).map(([id, char]) => (
            <button key={id}
              onClick={() => handleCharacterChange(id)}
              disabled={selectedCharacter.playerID === id}
              style={{
                padding: '8px 12px', 
                fontSize: '12px', 
                cursor: selectedCharacter.playerID === id ? 'not-allowed' : 'pointer',
                background: selectedCharacter.playerID === id ? '#10b981' : '#4a9eff',
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                opacity: selectedCharacter.playerID === id ? 0.7 : 1,
                transition: 'all 0.3s ease'
              }}>
              {char.name} {selectedCharacter.playerID === id && '✓'}
            </button>
          ))}
        </div>
      </div>

      {/* 연결 상태 표시 */}
      <div style={{
        position: 'fixed', top: '10px', right: '10px', zIndex: 1000,
        background: 'rgba(0,0,0,0.8)', color: 'white', padding: '8px 12px',
        borderRadius: '20px', fontSize: '12px',
        border: `2px solid ${connectionStatus === 'connected' ? '#10b981' : '#ef4444'}`,
        display: 'flex', alignItems: 'center', gap: '8px'
      }}>
        <span>{connectionStatus === 'connected' ? '✅' : '❌'}</span>
        <span>STS 백엔드</span>
        <span style={{ color: connectionStatus === 'connected' ? '#10b981' : '#ef4444' }}>
          {connectionStatus === 'connected' ? '연결됨' : '연결 실패'}
        </span>
      </div>

      {/* 메인 전투 화면 */}
      <CardBattleGame 
        selectedCharacter={selectedCharacter}
        onBattleEnd={handleBattleEnd}
      />
    </div>
  );
}

export default App;