import React, { useState, useEffect } from 'react';
import BattleService from '../services/battleService';

const ConnectionTest = () => {
  const [testResults, setTestResults] = useState({
    basicConnection: null,
    apiTest: null,
    battleStatus: null,
    timestamp: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const runConnectionTests = async () => {
    setIsLoading(true);
    const results = {
      timestamp: new Date().toLocaleTimeString()
    };

    try {
      // 1. 기본 API 테스트
      console.log('🔧 API 연결 테스트 시작...');
      const apiResult = await BattleService.testConnection();
      results.apiTest = {
        success: true,
        data: apiResult,
        message: '연결 성공'
      };
      console.log('✅ API 테스트 성공');
    } catch (error) {
      results.apiTest = {
        success: false,
        error: error.message,
        message: '연결 실패'
      };
      console.error('❌ API 테스트 실패:', error);
    }

    try {
      // 2. 전투 상태 조회 테스트 - 세션이 있을 때만 테스트
      console.log('🔧 전투 상태 테스트 시작...');
      
      // 먼저 전투를 시작해서 세션을 생성
      const battleStart = await BattleService.startBattle('TEST_PLAYER');
      if (battleStart && !battleStart.error) {
        // 세션이 생성된 후 상태 조회
        const battleResult = await BattleService.getBattleStatus('TEST_PLAYER');
        results.battleStatus = {
          success: true,
          data: battleResult,
          message: '상태 조회 성공'
        };
        console.log('✅ 전투 상태 테스트 성공');
      } else {
        throw new Error('전투 세션 생성 실패');
      }
    } catch (error) {
      results.battleStatus = {
        success: false,
        error: error.message,
        message: '상태 조회 실패'
      };
      console.error('❌ 전투 상태 테스트 실패:', error);
    }

    setTestResults(results);
    setIsLoading(false);
  };

  useEffect(() => {
    // 컴포넌트 마운트 시 자동으로 테스트 실행
    runConnectionTests();
  }, []);

  const getStatusIcon = (result) => {
    if (result === null) return '⏳';
    return result.success ? '✅' : '❌';
  };

  const getStatusColor = (result) => {
    if (result === null) return '#fbbf24';
    return result.success ? '#10b981' : '#ef4444';
  };

  const getOverallStatus = () => {
    if (testResults.apiTest && testResults.battleStatus) {
      if (testResults.apiTest.success && testResults.battleStatus.success) {
        return { icon: '✅', text: '전체 연결 성공', color: '#10b981' };
      }
    }
    
    if (testResults.apiTest && testResults.apiTest.success) {
      return { icon: '⚠️', text: '부분 연결 성공', color: '#fbbf24' };
    }
    
    return { icon: '❌', text: '연결 실패', color: '#ef4444' };
  };

  const overallStatus = getOverallStatus();

  return (
    <div style={{
      background: 'rgba(0, 0, 0, 0.9)',
      color: 'white',
      padding: '15px',
      borderRadius: '10px',
      fontSize: '12px',
      minWidth: '250px',
      border: '2px solid rgba(255, 255, 255, 0.2)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px'
      }}>
        <h4 style={{ margin: 0, color: '#4a9eff' }}>백엔드 연결 상태</h4>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px' 
        }}>
          <span style={{ 
            color: overallStatus.color, 
            fontSize: '14px' 
          }}>
            {overallStatus.icon}
          </span>
          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              background: 'transparent',
              border: '1px solid #4a9eff',
              color: '#4a9eff',
              padding: '2px 6px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '10px'
            }}
          >
            {showDetails ? '간단히' : '자세히'}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '10px' }}>
        <div style={{ marginBottom: '5px' }}>
          <span style={{ color: getStatusColor(testResults.apiTest) }}>
            {getStatusIcon(testResults.apiTest)}
          </span>
          <span style={{ marginLeft: '8px' }}>API 연결</span>
        </div>
        
        <div style={{ marginBottom: '5px' }}>
          <span style={{ color: getStatusColor(testResults.battleStatus) }}>
            {getStatusIcon(testResults.battleStatus)}
          </span>
          <span style={{ marginLeft: '8px' }}>전투 시스템</span>
        </div>
      </div>

      {showDetails && (
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.2)',
          paddingTop: '10px',
          fontSize: '10px'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <strong>서버:</strong> localhost:8090/testgame
          </div>
          
          {testResults.apiTest && (
            <div style={{ marginBottom: '8px' }}>
              <strong>API 테스트:</strong>
              <div style={{ 
                color: getStatusColor(testResults.apiTest),
                marginLeft: '10px' 
              }}>
                {testResults.apiTest.message}
                {testResults.apiTest.error && (
                  <div style={{ fontSize: '9px', opacity: 0.8 }}>
                    {testResults.apiTest.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {testResults.battleStatus && (
            <div style={{ marginBottom: '8px' }}>
              <strong>전투 상태:</strong>
              <div style={{ 
                color: getStatusColor(testResults.battleStatus),
                marginLeft: '10px' 
              }}>
                {testResults.battleStatus.message}
                {testResults.battleStatus.error && (
                  <div style={{ fontSize: '9px', opacity: 0.8 }}>
                    {testResults.battleStatus.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {testResults.timestamp && (
            <div style={{ fontSize: '9px', opacity: 0.7 }}>
              마지막 테스트: {testResults.timestamp}
            </div>
          )}
        </div>
      )}

      <div style={{ 
        display: 'flex', 
        gap: '5px', 
        marginTop: '10px' 
      }}>
        <button
          onClick={runConnectionTests}
          disabled={isLoading}
          style={{
            background: '#4a9eff',
            color: 'white',
            border: 'none',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '10px',
            opacity: isLoading ? 0.6 : 1
          }}
        >
          {isLoading ? '테스트중...' : '다시 테스트'}
        </button>
        
        {/* 전투 직접 시작 버튼 추가 */}
        <button
          onClick={async () => {
            try {
              console.log('🎮 전투 직접 시작...');
              await BattleService.startBattle('TEST_PLAYER');
              console.log('✅ 전투 시작 완료');
            } catch (error) {
              console.error('❌ 전투 시작 실패:', error);
            }
          }}
          style={{
            background: '#10b981',
            color: 'white',
            border: 'none',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          전투 시작
        </button>
      </div>
    </div>
  );
};

export default ConnectionTest;