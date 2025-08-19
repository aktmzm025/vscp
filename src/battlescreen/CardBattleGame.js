// src/battlescreen/CardBattleGame.js - 상태이상 테스트용 카드 대폭 추가
import React, {useState, useEffect, useCallback, useRef, useMemo} from 'react';
import BattleService from '../services/battleService';
import './CardBattleGame.css';

const CardBattleGame = ({selectedCharacter, onBattleEnd}) => {
  // 핵심 상태 관리
  const [gameState, setGameState] = useState('loading');
  const [playerHp, setPlayerHp] = useState(100);
  const [playerMaxHp, setPlayerMaxHp] = useState(100);
  const [playerEnergy, setPlayerEnergy] = useState(4);
  const [aliveMonsters, setAliveMonsters] = useState([]);
  const [monsterDetails, setMonsterDetails] = useState([]);
  const [selectedTarget, setSelectedTarget] = useState(0);
  const [currentTurn, setCurrentTurn] = useState(1);
  const [needsPlayerInput, setNeedsPlayerInput] = useState(false);
  const [battleLogs, setBattleLogs] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [hoveredCard, setHoveredCard] = useState(null);

  // 🔧 새로 추가: 상태이상 관리
  const [playerStatusEffects, setPlayerStatusEffects] = useState({});

  // useRef로 중복 호출 방지
  const isInitializing = useRef(false);
  const currentPlayerID = useRef(null);
  const battleStarted = useRef(false);

  // useMemo로 안정적인 playerID 생성
  const playerID = useMemo(() => {
    return selectedCharacter?.playerID || 'TEST_PLAYER';
  }, [selectedCharacter?.playerID]);

  // 🔧 대폭 확장: 상태이상 테스트용 카드들 추가
  const cards = useMemo(() => [
    // 기본 카드들
    {
      id: 'SKILL_001',
      name: '화염구',
      element: 'fire',
      cost: 1,
      icon: '🔥',
      minDamage: 8,
      maxDamage: 12,
      target: 'Pick',
      description: '단일 대상에게 화염 피해를 입히고 화상 상태이상을 걸 확률이 있습니다.',
      statusEffect: 'Burn (20% 확률, 2턴)',
      elementalBonus: '풀 속성에게 1.2배 피해'
    },
    {
      id: 'SKILL_002',
      name: '물의 구슬',
      element: 'water',
      cost: 1,
      icon: '💧',
      minDamage: 8,
      maxDamage: 12,
      target: 'Pick',
      description: '단일 대상에게 물 피해를 입히고 빙결 상태이상을 걸 확률이 있습니다.',
      statusEffect: 'Freeze (15% 확률, 1턴)',
      elementalBonus: '불 속성에게 1.2배 피해'
    },
    {
      id: 'SKILL_003',
      name: '자연의 구슬',
      element: 'nature',
      cost: 1,
      icon: '🌿',
      minDamage: 8,
      maxDamage: 12,
      target: 'Pick',
      description: '단일 대상에게 자연 피해를 입히고 독 상태이상을 걸 확률이 있습니다.',
      statusEffect: 'Poison (25% 확률, 3턴)',
      elementalBonus: '물 속성에게 1.2배 피해'
    },
    {
      id: 'SKILL_004',
      name: '무속성 구슬',
      element: 'none',
      cost: 1,
      icon: '⚫',
      minDamage: 10,
      maxDamage: 14,
      target: 'Pick',
      description: '단일 대상에게 순수 피해를 입힙니다. 속성 상성에 영향받지 않습니다.',
      statusEffect: '없음',
      elementalBonus: '모든 속성에게 동일한 피해'
    },
    // 🔧 새로 추가: 상태이상 테스트용 특수 카드들
    {
      id: 'STATUS_BURN_01',
      name: '강화 화염구',
      element: 'fire',
      cost: 2,
      icon: '🔥🔥',
      minDamage: 12,
      maxDamage: 18,
      target: 'Pick',
      description: '강력한 화염 공격으로 높은 확률로 화상을 입힙니다.',
      statusEffect: 'Burn (60% 확률, 3턴)',
      elementalBonus: '풀 속성에게 1.5배 피해'
    },
    {
      id: 'STATUS_POISON_01',
      name: '맹독 가시',
      element: 'nature',
      cost: 2,
      icon: '☠️🌿',
      minDamage: 6,
      maxDamage: 10,
      target: 'Pick',
      description: '약한 공격이지만 거의 확실하게 강력한 독을 주입합니다.',
      statusEffect: 'Poison (80% 확률, 4턴)',
      elementalBonus: '지속 독 피해 증가'
    },
    {
      id: 'STATUS_FREEZE_01',
      name: '얼음 감옥',
      element: 'water',
      cost: 2,
      icon: '🧊💎',
      minDamage: 10,
      maxDamage: 15,
      target: 'Pick',
      description: '대상을 얼음으로 감싸 움직임을 봉쇄합니다.',
      statusEffect: 'Freeze (70% 확률, 2턴)',
      elementalBonus: '불 속성에게 2배 피해'
    },
    {
      id: 'STATUS_MULTI_01',
      name: '원소 폭발',
      element: 'fire',
      cost: 3,
      icon: '💥🌈',
      minDamage: 15,
      maxDamage: 20,
      target: 'All',
      description: '모든 적에게 피해를 입히고 다양한 상태이상을 무작위로 적용합니다.',
      statusEffect: '랜덤 상태이상 (40% 확률)',
      elementalBonus: '모든 속성에 효과적'
    },
    {
      id: 'STATUS_BURN_POISON',
      name: '화독 구름',
      element: 'fire',
      cost: 3,
      icon: '🔥☠️',
      minDamage: 8,
      maxDamage: 12,
      target: 'All',
      description: '모든 적에게 화상과 독을 동시에 걸 확률이 있습니다.',
      statusEffect: 'Burn + Poison (각각 30% 확률)',
      elementalBonus: '지속 피해 특화'
    },
    {
      id: 'STATUS_TEST_MAX',
      name: '상태이상 실험',
      element: 'none',
      cost: 1,
      icon: '🧪⚗️',
      minDamage: 1,
      maxDamage: 3,
      target: 'Pick',
      description: '테스트용 카드로 90% 확률로 화상을 5턴 동안 적용합니다.',
      statusEffect: 'Burn (90% 확률, 5턴)',
      elementalBonus: '상태이상 테스트 전용'
    },
    {
      id: 'STATUS_POISON_MAX',
      name: '극독 실험',
      element: 'nature',
      cost: 1,
      icon: '☠️⚗️',
      minDamage: 1,
      maxDamage: 3,
      target: 'Pick',
      description: '테스트용 카드로 95% 확률로 독을 6턴 동안 적용합니다.',
      statusEffect: 'Poison (95% 확률, 6턴)',
      elementalBonus: '독 테스트 전용'
    },
    {
      id: 'STATUS_FREEZE_MAX',
      name: '절대빙결',
      element: 'water',
      cost: 1,
      icon: '🧊⚗️',
      minDamage: 1,
      maxDamage: 3,
      target: 'Pick',
      description: '테스트용 카드로 85% 확률로 빙결을 3턴 동안 적용합니다.',
      statusEffect: 'Freeze (85% 확률, 3턴)',
      elementalBonus: '빙결 테스트 전용'
    }
  ], []);

  // 🔧 새로 추가: 상태이상 아이콘 매핑
  const statusEffectIcons = useMemo(() => ({
    'Burn': '🔥',
    'Freeze': '🧊',
    'Poison': '☠️',
    'Blind': '👁️',
    'Stun': '💫'
  }), []);

  // 안전한 상태 업데이트 함수
  const updateGameState = useCallback((data) => {
    try {
      setError('');
      console.log('🔄 프론트엔드 상태 업데이트 (상태이상 포함):', data);

      const status = data?.battleStatus || data?.updateStatus || data;

      if (typeof status?.playerHp === 'number') {
        setPlayerHp(status.playerHp);
        console.log(`❤️ 프론트엔드 플레이어 HP 업데이트: ${status.playerHp}/${status.playerMaxHp || 100}`);
      }
      if (typeof status?.playerMaxHp === 'number') {
        setPlayerMaxHp(status.playerMaxHp);
      }
      if (typeof status?.currentTurn === 'number') {
        setCurrentTurn(status.currentTurn);
        console.log(`🔄 프론트엔드 턴 업데이트: ${status.currentTurn}`);
      }
      if (typeof status?.needsPlayerInput === 'boolean') {
        setNeedsPlayerInput(status.needsPlayerInput);
        console.log(`🎮 프론트엔드 입력 상태: ${status.needsPlayerInput}`);
      }

      // 🔧 새로 추가: 플레이어 상태이상 업데이트
      if (status?.playerStatusEffects) {
        setPlayerStatusEffects(status.playerStatusEffects);
        console.log(`🔮 플레이어 상태이상 업데이트:`, status.playerStatusEffects);
      }

      if (Array.isArray(status?.aliveMonsters)) {
        setAliveMonsters(status.aliveMonsters);
        console.log(`👹 프론트엔드 몬스터 업데이트: ${status.aliveMonsters.length}마리`, status.aliveMonsters);
      }

      if (Array.isArray(status?.monsterDetails)) {
        console.log('📊 프론트엔드 몬스터 상세 정보 업데이트 시작 (상태이상 포함)');
        setMonsterDetails([...status.monsterDetails]);
        status.monsterDetails.forEach((monster, index) => {
          console.log(`  프론트엔드 [${index}] ${monster.name}: HP ${monster.hp}/${monster.maxHp} (생존: ${monster.alive}), 상태이상: ${JSON.stringify(monster.statusEffects)}`);
        });
        console.log('✅ 프론트엔드 몬스터 상세 정보 업데이트 완료');
      }

      setSelectedTarget(prev => {
        const aliveCount = status?.aliveMonsters?.length || 0;
        if (prev >= aliveCount && aliveCount > 0) {
          console.log(`🎯 프론트엔드 타겟 리셋: ${prev} → 0 (살아있는 몬스터: ${aliveCount}마리)`);
          return 0;
        }
        return prev;
      });

      // 백엔드 로그 처리 개선 - 중복 제거 및 명확한 분류
      const logs = data?.battleResult?.battleLog || data?.initResult?.battleLog;
      if (Array.isArray(logs) && logs.length > 0) {
        setBattleLogs(prev => {
          const newLogs = logs
            .filter(log => {
              const message = log.detail || log.Message || '';
              return message &&
                !message.includes('공격 완료') &&
                !message.includes('처리중') &&
                !prev.some(existingLog => existingLog.message === message);
            })
            .map((log, index) => {
              const message = log.detail || log.Message || '';
              let actionType = log.actionType || 'system';
              let actor = log.actorName || 'System';

              // 메시지 내용에 따른 액션 타입 및 액터 분류
              if (message.includes('에게') && message.includes('피해를')) {
                if (actor === 'System' || !actor) {
                  if (message.includes('전사') && message.includes('피해를 받았습니다')) {
                    actionType = 'damage_received';
                    actor = '플레이어';
                  } else if (message.includes('피해를 입혔습니다')) {
                    actionType = 'damage_dealt';
                  } else {
                    actionType = 'monster_attack';
                    const monsterMatch = message.match(/^([가-힣\w\s]+?)이?가?\s/);
                    if (monsterMatch) {
                      actor = monsterMatch[1];
                    }
                  }
                }
              } else if (message.includes('회피') || message.includes('빗나감')) {
                actionType = 'miss';
              } else if (message.includes('회복')) {
                actionType = 'heal';
              } else if (message.includes('반사') || message.includes('물어뜯')) {
                actionType = 'special_ability';
              } else if (message.includes('상태에 걸렸습니다') || message.includes('상태이상')) {
                actionType = 'status_effect';
              }

              return {
                id: `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
                actor: actor,
                action: actionType,
                message: message,
                turn: log.turnNumber || status?.currentTurn || 1,
                timestamp: new Date().toLocaleTimeString()
              };
            });

          console.log(`📜 처리된 로그 ${newLogs.length}개:`, newLogs.map(log => `${log.actor}: ${log.message}`));
          return [...prev, ...newLogs].slice(-20); // 로그를 더 많이 보관
        });
      }

    } catch (error) {
      console.error('❌ 프론트엔드 상태 업데이트 오류:', error);
      setError(`프론트엔드 상태 업데이트 실패: ${error.message}`);
    }
  }, []);

  // 🔧 새로 추가: 상태이상 표시 컴포넌트
  const StatusEffectDisplay = React.memo(({ statusEffects, isPlayer = false }) => {
    if (!statusEffects || Object.keys(statusEffects).length === 0) {
      return null;
    }

    return (
      <div className={`status-effects-container ${isPlayer ? 'player-status' : 'monster-status'}`}>
        {Object.entries(statusEffects).map(([statusName, remainingTurns]) => (
          <div key={statusName} className={`status-effect-badge ${statusName.toLowerCase()}`}>
            <span className="status-icon">{statusEffectIcons[statusName] || '🔮'}</span>
            <span className="status-name">{statusName}</span>
            <span className="status-turns">{remainingTurns}</span>
          </div>
        ))}
      </div>
    );
  });

  // 전투 시작 함수
  const startBattle = useCallback(async (forceRestart = false) => {
    if (isInitializing.current && !forceRestart) {
      console.log('⏸️ 이미 초기화 중이므로 중단');
      return;
    }

    if (currentPlayerID.current === playerID && battleStarted.current && !forceRestart) {
      console.log('⏸️ 이미 같은 플레이어로 전투 시작됨:', playerID);
      return;
    }

    try {
      isInitializing.current = true;
      setGameState('loading');
      setError('');
      setBattleLogs([]);

      console.log('🎮 프론트엔드 전투 시작 요청:', playerID);

      const result = await BattleService.startBattle(playerID);
      console.log('📥 프론트엔드 전투 시작 응답:', result);

      if (result && !result.error) {
        updateGameState(result);
        setGameState('playing');

        currentPlayerID.current = playerID;
        battleStarted.current = true;

        setBattleLogs([{
          id: `init-${Date.now()}`,
          actor: 'System',
          action: 'system',
          message: `전투 시작! ${selectedCharacter?.name || '플레이어'}이(가) 야생 몬스터와 조우했습니다.`,
          turn: 1,
          timestamp: new Date().toLocaleTimeString()
        }]);

        console.log('✅ 프론트엔드 전투 시작 성공');
      } else {
        throw new Error(result?.error || result?.message || '전투 시작 실패');
      }
    } catch (error) {
      console.error('❌ 프론트엔드 전투 시작 실패:', error);
      setError(error.message || '전투 시작 실패');
      setGameState('error');

      currentPlayerID.current = null;
      battleStarted.current = false;
    } finally {
      isInitializing.current = false;
    }
  }, [playerID, updateGameState, selectedCharacter?.name]);

  // playerID 변경 감지 및 전투 시작
  useEffect(() => {
    if (currentPlayerID.current !== playerID) {
      console.log('🔄 playerID 변경 감지:', currentPlayerID.current, '→', playerID);
      battleStarted.current = false;
      startBattle(true);
    }
  }, [playerID, startBattle]);

  // 에너지 자동 회복
  useEffect(() => {
    if (needsPlayerInput && !isProcessing) {
      setPlayerEnergy(4);
      console.log('⚡ 프론트엔드 에너지 회복: 4/4');
    }
  }, [needsPlayerInput, isProcessing]);

  // 카드 사용 함수
  const handleCardClick = useCallback(async (card) => {
    if (isProcessing || playerEnergy < card.cost || !needsPlayerInput || aliveMonsters.length === 0) {
      console.log('❌ 프론트엔드 카드 사용 불가');
      return;
    }

    try {
      setIsProcessing(true);
      setPlayerEnergy(prev => Math.max(0, prev - card.cost));
      setError('');

      const targetMonster = monsterDetails[selectedTarget] || aliveMonsters[selectedTarget];
      const targetName = targetMonster?.name || targetMonster || '알 수 없는 적';
      const playerName = selectedCharacter?.name || '플레이어';

      console.log('🎯 프론트엔드 스킬 사용 전 상태:', {
        카드: card.name,
        스킬ID: card.id,
        타겟: targetName,
        타겟인덱스: selectedTarget,
        타겟현재HP: targetMonster?.hp,
        에너지비용: card.cost,
        상태이상효과: card.statusEffect
      });

      setBattleLogs(prev => [...prev, {
        id: `action-${Date.now()}`,
        actor: playerName,
        action: 'player_action',
        message: `🔮 ${card.name}(${card.element})을 ${targetName}에게 사용! [${card.statusEffect}]`,
        turn: currentTurn,
        timestamp: new Date().toLocaleTimeString()
      }]);

      const result = await BattleService.executeBattle(playerID, card.id, selectedTarget);
      console.log('📥 프론트엔드 전투 실행 응답:', result);

      if (result && !result.error) {
        updateGameState(result);

        // 상세한 전투 결과 로그 개선
        if (result.battleResult) {
          const { damage, isHit, Message } = result.battleResult;

          // 플레이어 공격 결과 로그
          if (isHit && damage > 0) {
            setBattleLogs(prev => [...prev, {
              id: `player-hit-${Date.now()}`,
              actor: playerName,
              action: 'player_attack_success',
              message: `💥 ${playerName}이(가) ${targetName}에게 ${damage}의 피해를 입혔습니다!`,
              turn: currentTurn,
              timestamp: new Date().toLocaleTimeString()
            }]);
          } else {
            setBattleLogs(prev => [...prev, {
              id: `player-miss-${Date.now()}`,
              actor: playerName,
              action: 'player_attack_miss',
              message: `😓 ${playerName}의 공격이 빗나갔습니다!`,
              turn: currentTurn,
              timestamp: new Date().toLocaleTimeString()
            }]);
          }

          console.log(`💥 플레이어 공격 결과: ${isHit ? `${targetName}에게 ${damage} 피해` : '공격 실패'}`);
        }

        if (result.battleEnded) {
          const isVictory = !result?.updateStatus?.aliveMonsters || result.updateStatus.aliveMonsters.length === 0;
          console.log(`🏁 프론트엔드 전투 종료: ${isVictory ? '승리' : '패배'}`);
          setGameState(isVictory ? 'victory' : 'defeat');

          battleStarted.current = false;
          currentPlayerID.current = null;

          setTimeout(() => {
            if (typeof onBattleEnd === 'function') {
              onBattleEnd(isVictory ? 'victory' : 'defeat');
            }
          }, 2000);
        }

        console.log('✅ 프론트엔드 스킬 사용 성공');
      } else {
        throw new Error(result?.error || result?.message || '스킬 사용 실패');
      }
    } catch (error) {
      console.error('❌ 프론트엔드 스킬 사용 실패:', error);
      setError(`스킬 사용 실패: ${error.message}`);
      setPlayerEnergy(prev => Math.min(4, prev + card.cost));
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, playerEnergy, needsPlayerInput, selectedTarget, playerID, aliveMonsters, monsterDetails, currentTurn, selectedCharacter?.name, updateGameState]);

  // 타겟 선택
  const handleTargetSelect = useCallback((targetIndex) => {
    if (needsPlayerInput && !isProcessing && targetIndex < aliveMonsters.length) {
      setSelectedTarget(targetIndex);
      const monster = monsterDetails[targetIndex];
      const playerName = selectedCharacter?.name || '플레이어';

      console.log('🎯 프론트엔드 타겟 선택:', {
        인덱스: targetIndex,
        몬스터명: aliveMonsters[targetIndex],
        상세정보: monster
      });

      if (monster) {
        setBattleLogs(prev => [...prev, {
          id: `target-${Date.now()}`,
          actor: playerName,
          action: 'target_select',
          message: `🎯 ${monster.name} 타겟 선택 (HP: ${monster.hp}/${monster.maxHp})`,
          turn: currentTurn,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }
    }
  }, [needsPlayerInput, isProcessing, aliveMonsters, monsterDetails, currentTurn, selectedCharacter?.name]);

  // 새 전투 시작 함수
  const handleNewBattle = useCallback(() => {
    console.log('🔄 새 전투 시작 요청');

    battleStarted.current = false;
    currentPlayerID.current = null;
    isInitializing.current = false;

    setGameState('loading');
    setError('');
    setBattleLogs([]);
    setSelectedTarget(0);
    setPlayerStatusEffects({}); // 🔧 새로 추가: 상태이상 초기화

    startBattle(true);
  }, [startBattle]);

  // 페이지 새로고침 함수
  const handleRefresh = useCallback(() => {
    console.log('🔄 페이지 새로고침');
    window.location.reload();
  }, []);

  // 카드 툴팁 컴포넌트
  const CardTooltip = React.memo(({ card, position }) => {
    if (!card) return null;

    return (
      <div
        className="card-tooltip"
        style={{
          position: 'fixed',
          left: position.x + 10,
          top: position.y - 200,
          zIndex: 2000
        }}
      >
        <div className="tooltip-header">
          <span className="tooltip-icon">{card.icon}</span>
          <span className="tooltip-name">{card.name}</span>
          <span className={`tooltip-element ${card.element}`}>{card.element.toUpperCase()}</span>
        </div>

        <div className="tooltip-cost">⚡ 에너지 비용: {card.cost}</div>

        <div className="tooltip-damage">
          💥 피해량: {card.minDamage}~{card.maxDamage}
        </div>

        <div className="tooltip-target">
          🎯 대상: {card.target === 'Pick' ? '단일' : card.target === 'All' ? '모든 적' : '랜덤'}
        </div>

        <div className="tooltip-description">
          {card.description}
        </div>

        <div className="tooltip-status">
          🔮 상태이상: {card.statusEffect}
        </div>

        <div className="tooltip-elemental">
          ⚡ 속성 효과: {card.elementalBonus}
        </div>
      </div>
    );
  });

  // 로딩 화면
  if (gameState === 'loading') {
    return (
      <div className="battle-container-image loading">
        <div className="loading-content">
          <h2>⚔️ 전투 준비 중...</h2>
          <p>MySQL에서 랜덤 몬스터 생성 중...</p>
          <div className="loading-spinner">🎲🎲🎲</div>
        </div>
      </div>
    );
  }

  // 에러 화면
  if (gameState === 'error') {
    return (
      <div className="battle-container-image error">
        <div className="error-content">
          <h2>❌ 전투 시작 실패</h2>
          <p>{error}</p>
          <button onClick={handleNewBattle} className="retry-btn">다시 시도</button>
          <button onClick={handleRefresh} className="retry-btn refresh">새로고침</button>
        </div>
      </div>
    );
  }

  // 게임 종료 화면
  if (gameState === 'victory' || gameState === 'defeat') {
    return (
      <div className="battle-container-image game-end">
        <div className={`end-content ${gameState}`}>
          <h2>{gameState === 'victory' ? '🏆 승리!' : '💀 패배!'}</h2>
          <p>{gameState === 'victory' ? '모든 적을 물리쳤습니다!' : '플레이어가 쓰러졌습니다...'}</p>
          <div className="battle-stats">
            <div>턴 수: {currentTurn}</div>
            <div>로그: {battleLogs.length}개</div>
          </div>
          <button onClick={handleRefresh} className="retry-btn">새 게임</button>
        </div>
      </div>
    );
  }

  return (
    <div className="battle-container-image">
      {/* 상단 UI 바 */}
      <div className="top-ui-bar">
        <div className="turn-display">턴 {currentTurn}</div>
        <div className="player-hp-bar">
          <span className="hp-label">❤️ {playerHp}/{playerMaxHp}</span>
          <div className="hp-bar-bg">
            <div
              className="hp-bar-fill"
              style={{ width: `${(playerHp / playerMaxHp) * 100}%` }}
            />
          </div>
          {/* 🔧 새로 추가: 플레이어 상태이상 표시 */}
          <StatusEffectDisplay statusEffects={playerStatusEffects} isPlayer={true} />
        </div>
        <div className="energy-display-top">
          <div className="energy-orb">
            <span>⚡</span>
            <span>{playerEnergy}</span>
          </div>
        </div>
      </div>

      {/* 메인 전투 화면 */}
      <div className="main-battle-screen">
        {/* 좌측: 플레이어 */}
        <div className="left-player-area">
          <div className="player-character">
            <div className="player-avatar-large">
              {selectedCharacter?.playerID === 'PLAYER_war' ? '⚔️' :
                selectedCharacter?.playerID === 'PLAYER_rog' ? '🗡️' :
                  selectedCharacter?.playerID === 'PLAYER_mag' ? '🧙‍♂️' : '🧙‍♂️'}
            </div>
            <div className="player-name-display">{selectedCharacter?.name || '플레이어'}</div>
            <div className="player-stats-display">
              ⚔️ {selectedCharacter?.attack || 20} | 🍀 {selectedCharacter?.luck || 8}
            </div>
            {/* 🔧 새로 추가: 플레이어 상태이상 상세 표시 */}
            {Object.keys(playerStatusEffects).length > 0 && (
              <div className="player-status-details">
                <div className="status-title">🔮 현재 상태이상</div>
                <StatusEffectDisplay statusEffects={playerStatusEffects} isPlayer={true} />
              </div>
            )}
          </div>
        </div>

        {/* 우측: 몬스터들 */}
        <div className="right-monster-area">
          {monsterDetails.length > 0 ? (
            monsterDetails.map((monster, index) => (
              <div
                key={`${monster.name}-${index}-${monster.id || index}`}
                className={`monster-slot ${selectedTarget === index ? 'targeted' : ''}`}
                onClick={() => handleTargetSelect(index)}
              >
                <div className="monster-avatar-large">👹</div>
                <div className="monster-name-tag">{monster.name}</div>
                <div className="monster-hp-display">
                  <span>❤️ {monster.hp}/{monster.maxHp}</span>
                  <div className="monster-hp-bar">
                    <div
                      className="monster-hp-fill"
                      style={{ width: `${(monster.hp / monster.maxHp) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="monster-details-compact">
                  <span>⚔️ {monster.minAtk}~{monster.maxAtk}</span>
                  <span className={`element-tag ${monster.element?.toLowerCase()}`}>
                    {monster.element}
                  </span>
                </div>
                {monster.special && (
                  <div className="monster-special-tag">✨ {monster.special}</div>
                )}
                {/* 🔧 새로 추가: 몬스터 상태이상 표시 */}
                {monster.statusEffects && Object.keys(monster.statusEffects).length > 0 && (
                  <div className="monster-status-area">
                    <div className="status-label">🔮 상태이상</div>
                    <StatusEffectDisplay statusEffects={monster.statusEffects} isPlayer={false} />
                  </div>
                )}
                {selectedTarget === index && (
                  <div className="target-indicator-large">🎯 타겟</div>
                )}
              </div>
            ))
          ) : (
            <div className="victory-display">
              <div className="victory-icon">🎉</div>
              <div className="victory-text">승리!</div>
            </div>
          )}
        </div>
      </div>

      {/* 하단: 카드 덱 영역 - 스크롤 가능하게 확장 */}
      <div className="bottom-card-area">
        <div className="cards-section-title">
          🃏 카드 덱 ({cards.length}장) - 상태이상 테스트용 카드 포함
        </div>
        <div className="cards-hand-scrollable">
          {cards.map((card) => {
            const canUse = playerEnergy >= card.cost && needsPlayerInput && !isProcessing && aliveMonsters.length > 0;
            const isTestCard = card.id.startsWith('STATUS_');
            
            return (
              <div
                key={card.id}
                className={`battle-card ${card.element} ${canUse ? 'usable' : 'disabled'} ${isTestCard ? 'test-card' : ''}`}
                onClick={() => canUse && handleCardClick(card)}
                onMouseEnter={(e) => {
                  setHoveredCard({
                    card,
                    position: { x: e.clientX, y: e.clientY }
                  });
                }}
                onMouseMove={(e) => {
                  if (hoveredCard) {
                    setHoveredCard({
                      card,
                      position: { x: e.clientX, y: e.clientY }
                    });
                  }
                }}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="card-cost-circle">{card.cost}</div>
                <div className="card-icon-main">{card.icon}</div>
                <div className="card-name-main">{card.name}</div>
                <div className="card-element-badge">{card.element.toUpperCase()}</div>
                {/* 🔧 새로 추가: 상태이상 표시 */}
                {card.statusEffect !== '없음' && (
                  <div className="card-status-indicator">
                    🔮 {card.statusEffect.split(' ')[0]}
                  </div>
                )}
                {/* 🔧 테스트 카드 표시 */}
                {isTestCard && (
                  <div className="test-card-badge">🧪 TEST</div>
                )}
              </div>
            );
          })}
        </div>

        {/* 액션 상태 */}
        <div className="action-status">
          <div className={`turn-status ${needsPlayerInput ? 'active' : 'waiting'}`}>
            {needsPlayerInput ? '▶️ 플레이어 턴' : '⏸️ 대기 중'}
          </div>
          {isProcessing && (
            <div className="processing-indicator">🔄 처리중...</div>
          )}
          <div className="status-test-info">
            🔮 상태이상 테스트: 화상🔥, 독☠️, 빙결🧊 카드로 테스트해보세요!
          </div>
        </div>
      </div>

      {/* 우상단: 개선된 전투 로그 */}
      {battleLogs.length > 0 && (
        <div className="compact-log">
          <div className="log-title">📜 전투 로그 (상태이상 포함)</div>
          <div className="log-entries-compact">
            {battleLogs.slice(-8).map(log => (
              <div key={log.id} className="log-entry-compact">
                <span className="log-time">{log.timestamp}</span>
                <div className={`log-message-compact log-${log.action}`}>
                  <span className="log-actor">[{log.actor}]</span> {log.message}
                </div>
              </div>
            ))}
          </div>
          <button
            className="clear-log-btn"
            onClick={() => setBattleLogs([])}
            title="로그 지우기"
          >
            🗑️
          </button>
        </div>
      )}

      {/* 카드 툴팁 */}
      {hoveredCard && (
        <CardTooltip
          card={hoveredCard.card}
          position={hoveredCard.position}
        />
      )}

      {/* 에러 알림 */}
      {error && (
        <div className="error-notification">
          ⚠️ {error}
          <button onClick={() => setError('')}>✕</button>
        </div>
      )}

      {/* 하단 버튼들 */}
      <div className="bottom-buttons">
        <button
          className="game-btn refresh-btn"
          onClick={handleRefresh}
          disabled={isProcessing}
        >
          🔄 새로고침
        </button>
        <button
          className="game-btn new-battle-btn"
          onClick={handleNewBattle}
          disabled={isProcessing}
        >
          ⚔️ 새 전투
        </button>
      </div>

      {/* 🔧 새로 추가: 상태이상 테스트 가이드 */}
      <div className="status-test-guide">
        <div className="guide-title">🧪 상태이상 테스트 가이드</div>
        <div className="guide-content">
          <div className="guide-item">🔥 <strong>화상 테스트</strong>: "강화 화염구", "상태이상 실험" 카드 사용</div>
          <div className="guide-item">☠️ <strong>독 테스트</strong>: "맹독 가시", "극독 실험" 카드 사용</div>
          <div className="guide-item">🧊 <strong>빙결 테스트</strong>: "얼음 감옥", "절대빙결" 카드 사용</div>
          <div className="guide-item">💥 <strong>다중 테스트</strong>: "원소 폭발", "화독 구름" 카드 사용</div>
        </div>
      </div>
    </div>
  );
};

export default CardBattleGame;