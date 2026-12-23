import aCat from './assets/training/a_cat.jpg';
import bDog from './assets/training/b_dog.jpg';
import cDuck from './assets/training/c_duck.jpg';
import dChicken from './assets/training/d_chicken.jpg';
import eDog from './assets/training/e_dog.jpg';
import gChicken from './assets/training/g_chicken.jpg';
import hDuck from './assets/training/h_duck.jpg';
import iCat from './assets/training/i_cat.jpg';
import kDuck from './assets/training/k_duck.jpg';
import lChicken from './assets/training/l_chicken.jpg';
import mCat from './assets/training/m_cat.jpg';
import nDog from './assets/training/n_dog.jpg';

export const CLASSES = [
  { id: 'dog', name: 'Chó', emoji: '🐶', color: 'blue', description: '4 chân, mõm dài, tai cụp hoặc vểnh.' },
  { id: 'cat', name: 'Mèo', emoji: '🐱', color: 'pink', description: '4 chân, tai nhọn, đuôi dài.' },
  { id: 'chicken', name: 'Gà', emoji: '🐓', color: 'yellow', description: '2 chân, có mào, mỏ nhọn.' },
  { id: 'duck', name: 'Vịt', emoji: '🦆', color: 'green', description: '2 chân, mỏ dẹt, cổ dài.' }
];

const SPECIES_OPTIONS = [
  { value: 'dog', label: 'Chó', emoji: '🐶' },
  { value: 'cat', label: 'Mèo', emoji: '🐱' },
  { value: 'chicken', label: 'Gà', emoji: '🐓' },
  { value: 'duck', label: 'Vịt', emoji: '🦆' }
];

const LEGS_OPTIONS = [
  { value: 'two-legs', label: 'Nhóm 2 chân', emoji: '🐾' },
  { value: 'four-legs', label: 'Nhóm 4 chân', emoji: '🐾' },
  { value: 'no-legs', label: 'Nhóm không chân', emoji: '〰️' },
  { value: 'unknown', label: 'Chưa xác định', emoji: '❔' }
];

const TRAIT_OPTIONS = [
  { value: 'feathers-beak', label: 'Có lông vũ và có mỏ', emoji: '🪶' },
  { value: 'fur-whiskers', label: 'Có lông mao và ria mép', emoji: '🐾' },
  { value: 'webbed-feet', label: 'Chân có màng để bơi', emoji: '🦆' },
  { value: 'red-comb', label: 'Có mào đỏ trên đầu', emoji: '🐓' }
];

const SOUND_OPTIONS = [
  { value: 'woof', label: 'Tiếng "Gâu gâu"', emoji: '🐶' },
  { value: 'meow', label: 'Tiếng "Meo meo"', emoji: '🐱' },
  { value: 'cluck', label: 'Tiếng "Cục tác / Ò ó o"', emoji: '🐓' },
  { value: 'quack', label: 'Tiếng "Cạp cạp"', emoji: '🦆' }
];

export const QUESTION_BANK = [
  {
    id: 1, title: 'Tìm đúng tên loài (Chó trắng)', rule: 'Phân loại theo tên loài', image: eDog,
    imageAlt: 'Chó trắng đang nằm', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Hình ảnh là một chú chó trắng và máy cũng phân loại vào nhóm Chó. Máy đã phân loại đúng.'
  },
  {
    id: 2, title: 'Máy có nhầm chú mèo này không?', rule: 'Phân loại theo tên loài', image: aCat,
    imageAlt: 'Mèo lông sáng màu', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình ảnh thực tế là mèo nhưng máy lại trả lời Chó. Máy có thể phân loại nhầm khi màu lông giống nhau.'
  },
  {
    id: 3, title: 'Vịt có mấy chân?', rule: 'Phân loại theo số lượng chân', image: cDuck,
    imageAlt: 'Vịt trắng đang đứng', output: 'two-legs', outputLabel: 'Nhóm 2 chân', outputEmoji: '🐾',
    options: LEGS_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú vịt có 2 chân. Máy đã xếp đúng vào Nhóm 2 chân.'
  },
  {
    id: 4, title: 'Đặc điểm của gà trống', rule: 'Phân loại theo đặc điểm chung', image: dChicken,
    imageAlt: 'Gà trống nhiều màu sắc', output: 'feathers-beak', outputLabel: 'Có lông vũ và có mỏ', outputEmoji: '🪶',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Gà có lông vũ và có mỏ. Máy đã nhận ra đúng đặc điểm chung của loài gà.'
  },
  {
    id: 5, title: 'Nhận diện chú chó nâu', rule: 'Phân loại theo tên loài', image: bDog,
    imageAlt: 'Chó lông nâu đang ngồi', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Đây là chú chó lông nâu, máy đã phân loại chính xác vào nhóm Chó.'
  },
  {
    id: 6, title: 'Chú vịt biết bơi', rule: 'Phân loại theo tên loài', image: hDuck,
    imageAlt: 'Vịt đang đi trên cỏ', output: 'chicken', outputLabel: 'Gà', outputEmoji: '🐓',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình ảnh là con vịt (mỏ dẹt) nhưng máy lại đoán nhầm thành Gà!'
  },
  {
    id: 7, title: 'Đếm chân chú mèo nhỏ', rule: 'Phân loại theo số lượng chân', image: iCat,
    imageAlt: 'Mèo đang nhìn thẳng', output: 'four-legs', outputLabel: 'Nhóm 4 chân', outputEmoji: '🐾',
    options: LEGS_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Mèo thuộc nhóm động vật có 4 chân. Máy đã phân loại chính xác.'
  },
  {
    id: 8, title: 'Gà mái đang kiếm ăn', rule: 'Phân loại theo tên loài', image: gChicken,
    imageAlt: 'Gà đang đứng trong vườn', output: 'chicken', outputLabel: 'Gà', outputEmoji: '🐓',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú gà có mào đỏ và mỏ nhọn, máy đã nhận diện đúng là Gà.'
  },
  {
    id: 9, title: 'Tiếng kêu của chú chó', rule: 'Phân loại theo tiếng kêu', image: nDog,
    imageAlt: 'Chó đang đứng', output: 'woof', outputLabel: 'Tiếng "Gâu gâu"', outputEmoji: '🐶',
    options: SOUND_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú chó kêu "Gâu gâu". Máy đã ghép đúng tiếng kêu của loài chó.'
  },
  {
    id: 10, title: 'Mèo con đáng yêu', rule: 'Phân loại theo tên loài', image: mCat,
    imageAlt: 'Mèo lông vằn', output: 'cat', outputLabel: 'Mèo', outputEmoji: '🐱',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú mèo có tai nhọn và ria mép dài, máy đã nhận diện đúng là Mèo.'
  },
  {
    id: 11, title: 'Đếm chân chú gà', rule: 'Phân loại theo số lượng chân', image: lChicken,
    imageAlt: 'Gà đứng trên sân', output: 'four-legs', outputLabel: 'Nhóm 4 chân', outputEmoji: '🐾',
    options: LEGS_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Gà chỉ có 2 chân thôi! Máy đã đếm nhầm thành Nhóm 4 chân.'
  },
  {
    id: 12, title: 'Chú vịt vàng', rule: 'Phân loại theo tên loài', image: kDuck,
    imageAlt: 'Vịt đang bơi', output: 'duck', outputLabel: 'Vịt', outputEmoji: '🦆',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú vịt có mỏ dẹt và cổ dài, máy đã nhận diện chính xác là Vịt.'
  },
  {
    id: 13, title: 'Đặc điểm của vịt', rule: 'Phân loại theo đặc điểm chung', image: cDuck,
    imageAlt: 'Vịt trắng', output: 'webbed-feet', outputLabel: 'Chân có màng để bơi', outputEmoji: '🦆',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Vịt có bàn chân có màng giúp bơi giỏi dưới nước. Máy đã chọn đúng đặc điểm!'
  },
  {
    id: 14, title: 'Tiếng kêu của mèo', rule: 'Phân loại theo tiếng kêu', image: iCat,
    imageAlt: 'Mèo đang ngồi', output: 'woof', outputLabel: 'Tiếng "Gâu gâu"', outputEmoji: '🐶',
    options: SOUND_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình là chú mèo (kêu "Meo meo") nhưng máy lại chọn tiếng "Gâu gâu" của chó!'
  },
  {
    id: 15, title: 'Chó có mấy chân?', rule: 'Phân loại theo số lượng chân', image: bDog,
    imageAlt: 'Chó nâu', output: 'two-legs', outputLabel: 'Nhóm 2 chân', outputEmoji: '🐾',
    options: LEGS_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Chó có 4 chân, nhưng máy lại xếp nhầm vào Nhóm 2 chân vì góc chụp!'
  },
  {
    id: 16, title: 'Đặc điểm của mèo', rule: 'Phân loại theo đặc điểm chung', image: mCat,
    imageAlt: 'Mèo vằn', output: 'fur-whiskers', outputLabel: 'Có lông mao và ria mép', outputEmoji: '🐾',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Mèo có bộ lông mao mềm mượt và ria mép dài. Máy đã phân loại đúng.'
  },
  {
    id: 17, title: 'Tiếng kêu của vịt', rule: 'Phân loại theo tiếng kêu', image: kDuck,
    imageAlt: 'Vịt bơi trên nước', output: 'quack', outputLabel: 'Tiếng "Cạp cạp"', outputEmoji: '🦆',
    options: SOUND_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú vịt kêu "Cạp cạp". Máy đã nhận diện đúng tiếng kêu của vịt.'
  },
  {
    id: 18, title: 'Nhận diện gà trong vườn', rule: 'Phân loại theo tên loài', image: lChicken,
    imageAlt: 'Gà trong vườn', output: 'duck', outputLabel: 'Vịt', outputEmoji: '🦆',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Đây là con gà có mào đỏ và mỏ nhọn, nhưng máy lại nhầm sang con Vịt!'
  },
  {
    id: 19, title: 'Đặc điểm nổi bật của gà', rule: 'Phân loại theo đặc điểm chung', image: gChicken,
    imageAlt: 'Gà có mào đỏ', output: 'red-comb', outputLabel: 'Có mào đỏ trên đầu', outputEmoji: '🐓',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Gà có chiếc mào đỏ đặc trưng trên đầu. Máy đã tìm đúng đặc điểm!'
  },
  {
    id: 20, title: 'Tiếng kêu của gà', rule: 'Phân loại theo tiếng kêu', image: dChicken,
    imageAlt: 'Gà trống', output: 'cluck', outputLabel: 'Tiếng "Cục tác / Ò ó o"', outputEmoji: '🐓',
    options: SOUND_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Gà trống gáy "Ò ó o" và gà mái kêu "Cục tác". Máy đã trả lời chính xác!'
  }
];

export function pickRandomChallenges(count = 5) {
  const pool = [...QUESTION_BANK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const getClass = (id) => CLASSES.find(c => c.id === id);
