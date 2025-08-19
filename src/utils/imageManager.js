// 전투 화면 전용 이미지 관리 시스템

// 배틀 이미지 imports
import forest from '../img/forest.png';
import m1 from '../img/m1.png';
import e1 from '../img/e1.png';
import w1 from '../img/w1.png';
import d1 from '../img/d1.png';

// 카드 배경 이미지
import red from '../img/red.png';
import blue from '../img/blue.png';
import green from '../img/green.png';
import none from '../img/none.png';

// 이펙트 이미지
import fire from '../img/fire.png';
import water from '../img/water.png';
import glass from '../img/glass.png';
import nonee from '../img/nonee.png';

// 전투 관련 이미지만 포함
export const BattleImages = {
  battle: {
    background: forest,
    player: m1,
    enemy: e1,
    characters: {
      warrior: w1,
      mage: d1,
      default: m1
    },
    cards: {
      fire: red,
      water: blue,
      nature: green,
      none: none
    },
    effects: {
      fire: fire,
      water: water,
      nature: glass,
      none: nonee
    }
  }
};

class ImageManager {
  // 전투 배경 가져오기
  static getBattleBackground() {
    return BattleImages.battle.background;
  }

  // 전투 플레이어 이미지 가져오기
  static getBattlePlayer() {
    return BattleImages.battle.player;
  }

  // 전투 적 이미지 가져오기
  static getBattleEnemy() {
    return BattleImages.battle.enemy;
  }

  // 캐릭터 이미지 가져오기
  static getCharacterImage(characterType) {
    const character = BattleImages.battle.characters[characterType];
    return character || BattleImages.battle.characters.default;
  }

  // 카드 배경 이미지 가져오기
  static getCardBackground(element) {
    const cardBg = BattleImages.battle.cards[element];
    return cardBg || BattleImages.battle.cards.none;
  }

  // 이펙트 이미지 가져오기
  static getEffectImage(element) {
    const effect = BattleImages.battle.effects[element];
    return effect || BattleImages.battle.effects.none;
  }

  // 전투 이미지 프리로딩
  static async preloadBattleImages() {
    const imagePromises = [];
    
    try {
      // 배틀 관련 이미지들 프리로드
      const battleImagesFlat = [
        BattleImages.battle.background,
        BattleImages.battle.player,
        BattleImages.battle.enemy,
        ...Object.values(BattleImages.battle.characters),
        ...Object.values(BattleImages.battle.cards),
        ...Object.values(BattleImages.battle.effects)
      ];

      battleImagesFlat.forEach(imageSrc => {
        if (imageSrc) {
          const promise = new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load image: ${imageSrc}`));
            img.src = imageSrc;
          });
          imagePromises.push(promise);
        }
      });

      await Promise.all(imagePromises);
      console.log('✅ 전투 이미지 프리로딩 완료');
      return true;
    } catch (error) {
      console.error('❌ 전투 이미지 프리로딩 실패:', error);
      return false;
    }
  }

  // 이미지 URL 유효성 검사
  static validateImageUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  // 모든 전투 이미지 상태 확인
  static async checkAllBattleImages() {
    const results = {
      background: await this.validateImageUrl(this.getBattleBackground()),
      player: await this.validateImageUrl(this.getBattlePlayer()),
      enemy: await this.validateImageUrl(this.getBattleEnemy()),
      characters: {},
      cards: {},
      effects: {}
    };

    // 캐릭터 이미지 확인
    for (const [key, value] of Object.entries(BattleImages.battle.characters)) {
      results.characters[key] = await this.validateImageUrl(value);
    }

    // 카드 배경 이미지 확인
    for (const [key, value] of Object.entries(BattleImages.battle.cards)) {
      results.cards[key] = await this.validateImageUrl(value);
    }

    // 이펙트 이미지 확인
    for (const [key, value] of Object.entries(BattleImages.battle.effects)) {
      results.effects[key] = await this.validateImageUrl(value);
    }

    return results;
  }
}

export default ImageManager;