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
  { id: 'dog', name: 'Chó', emoji: '🐶', color: 'blue' },
  { id: 'cat', name: 'Mèo', emoji: '🐱', color: 'pink' },
  { id: 'chicken', name: 'Gà', emoji: '🐓', color: 'yellow' },
  { id: 'duck', name: 'Vịt', emoji: '🦆', color: 'green' }
];

const SPECIES_OPTIONS = [
  { value: 'dog', label: 'Chó', emoji: '🐶' },
  { value: 'cat', label: 'Mèo', emoji: '🐱' },
  { value: 'chicken', label: 'Gà', emoji: '🐓' },
  { value: 'duck', label: 'Vịt', emoji: '🦆' }
];

const LEGS_OPTIONS = [
  { value: 'two-legs', label: 'Nhóm 2 chân', emoji: '2️⃣' },
  { value: 'four-legs', label: 'Nhóm 4 chân', emoji: '4️⃣' },
  { value: 'six-legs', label: 'Nhóm 6 chân', emoji: '6️⃣' },
  { value: 'no-legs', label: 'Nhóm không chân', emoji: '0️⃣' }
];

const TRAIT_OPTIONS = [
  { value: 'dog-trait', label: '4 chân, mõm dài, thích gặm xương', emoji: '🦴' },
  { value: 'cat-trait', label: '4 chân, ria mép dài, leo trèo giỏi', emoji: '🧶' },
  { value: 'chicken-trait', label: '2 chân, có mào đỏ, mỏ nhọn', emoji: '👑' },
  { value: 'duck-trait', label: '2 chân, mỏ dẹt, chân có màng bơi', emoji: '🌊' }
];

const SOUND_OPTIONS = [
  { value: 'woof', label: 'Tiếng "Gâu gâu"', emoji: '🔊' },
  { value: 'meow', label: 'Tiếng "Meo meo"', emoji: '💬' },
  { value: 'cluck', label: 'Tiếng "Cục tác / Ò ó o"', emoji: '🎵' },
  { value: 'quack', label: 'Tiếng "Cạp cạp"', emoji: '🗣️' }
];

export const QUESTION_BANK = [
  // --- 10 câu máy phân loại ĐÚNG ---
  {
    id: 1, title: 'Tìm đúng tên loài (Chó trắng)', rule: 'Phân loại theo tên loài', image: eDog,
    imageAlt: 'Chó trắng đang nằm', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Hình ảnh là một chú chó trắng và máy cũng phân loại vào nhóm Chó. Máy đã phân loại đúng.'
  },
  {
    id: 2, title: 'Vịt có mấy chân?', rule: 'Phân loại theo số lượng chân', image: cDuck,
    imageAlt: 'Vịt trắng đang đứng', output: 'two-legs', outputLabel: 'Nhóm 2 chân', outputEmoji: '2️⃣',
    options: LEGS_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú vịt có 2 chân. Máy đã xếp đúng vào Nhóm 2 chân.'
  },
  {
    id: 3, title: 'Đặc điểm của gà trống', rule: 'Phân loại theo đặc điểm riêng', image: dChicken,
    imageAlt: 'Gà trống nhiều màu sắc', output: 'chicken-trait', outputLabel: '2 chân, có mào đỏ, mỏ nhọn', outputEmoji: '👑',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Gà có 2 chân, mào đỏ trên đầu và mỏ nhọn. Máy đã chọn đúng đặc điểm của gà.'
  },
  {
    id: 4, title: 'Nhận diện chú chó nâu', rule: 'Phân loại theo tên loài', image: bDog,
    imageAlt: 'Chó lông nâu đang ngồi', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Đây là chú chó lông nâu, máy đã phân loại chính xác vào nhóm Chó.'
  },
  {
    id: 5, title: 'Đếm chân chú mèo nhỏ', rule: 'Phân loại theo số lượng chân', image: iCat,
    imageAlt: 'Mèo đang nhìn thẳng', output: 'four-legs', outputLabel: 'Nhóm 4 chân', outputEmoji: '4️⃣',
    options: LEGS_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Mèo thuộc nhóm động vật có 4 chân. Máy đã phân loại chính xác.'
  },
  {
    id: 6, title: 'Gà mái trong vườn', rule: 'Phân loại theo tên loài', image: gChicken,
    imageAlt: 'Gà đang đứng trong vườn', output: 'chicken', outputLabel: 'Gà', outputEmoji: '🐓',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú gà có mào đỏ và mỏ nhọn, máy đã nhận diện đúng là Gà.'
  },
  {
    id: 7, title: 'Tiếng kêu của chú chó', rule: 'Phân loại theo tiếng kêu', image: nDog,
    imageAlt: 'Chó đang đứng', output: 'woof', outputLabel: 'Tiếng "Gâu gâu"', outputEmoji: '🔊',
    options: SOUND_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú chó kêu "Gâu gâu". Máy đã ghép đúng tiếng kêu của loài chó.'
  },
  {
    id: 8, title: 'Mèo con đáng yêu', rule: 'Phân loại theo tên loài', image: mCat,
    imageAlt: 'Mèo lông vằn', output: 'cat', outputLabel: 'Mèo', outputEmoji: '🐱',
    options: SPECIES_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú mèo có tai nhọn và ria mép dài, máy đã nhận diện đúng là Mèo.'
  },
  {
    id: 9, title: 'Đặc điểm của vịt', rule: 'Phân loại theo đặc điểm riêng', image: cDuck,
    imageAlt: 'Vịt trắng', output: 'duck-trait', outputLabel: '2 chân, mỏ dẹt, chân có màng bơi', outputEmoji: '🌊',
    options: TRAIT_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Vịt có 2 chân, mỏ dẹt và bàn chân có màng để bơi dưới nước. Máy đã chọn đúng!'
  },
  {
    id: 10, title: 'Tiếng kêu của vịt', rule: 'Phân loại theo tiếng kêu', image: kDuck,
    imageAlt: 'Vịt bơi trên nước', output: 'quack', outputLabel: 'Tiếng "Cạp cạp"', outputEmoji: '🗣️',
    options: SOUND_OPTIONS, machineCorrect: true, judgment: 'correct',
    explanation: 'Chú vịt kêu "Cạp cạp". Máy đã nhận diện đúng tiếng kêu của vịt.'
  },

  // --- 10 câu máy phân loại SAI ---
  {
    id: 11, title: 'Máy có nhầm chú mèo này không?', rule: 'Phân loại theo tên loài', image: aCat,
    imageAlt: 'Mèo lông sáng màu', output: 'dog', outputLabel: 'Chó', outputEmoji: '🐶',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình ảnh thực tế là Mèo nhưng máy lại trả lời Chó. Máy đã phân loại sai!'
  },
  {
    id: 12, title: 'Chú vịt trên cỏ', rule: 'Phân loại theo tên loài', image: hDuck,
    imageAlt: 'Vịt đang đi trên cỏ', output: 'chicken', outputLabel: 'Gà', outputEmoji: '🐓',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình ảnh là con Vịt (mỏ dẹt) nhưng máy lại đoán nhầm thành Gà!'
  },
  {
    id: 13, title: 'Đếm chân chú gà', rule: 'Phân loại theo số lượng chân', image: lChicken,
    imageAlt: 'Gà đứng trên sân', output: 'four-legs', outputLabel: 'Nhóm 4 chân', outputEmoji: '4️⃣',
    options: LEGS_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Gà chỉ có 2 chân thôi! Máy đã đếm nhầm thành Nhóm 4 chân.'
  },
  {
    id: 14, title: 'Tiếng kêu của mèo', rule: 'Phân loại theo tiếng kêu', image: iCat,
    imageAlt: 'Mèo đang ngồi', output: 'woof', outputLabel: 'Tiếng "Gâu gâu"', outputEmoji: '🔊',
    options: SOUND_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Hình là chú Mèo (kêu "Meo meo") nhưng máy lại chọn tiếng "Gâu gâu" của chó!'
  },
  {
    id: 15, title: 'Chó có mấy chân?', rule: 'Phân loại theo số lượng chân', image: bDog,
    imageAlt: 'Chó nâu', output: 'two-legs', outputLabel: 'Nhóm 2 chân', outputEmoji: '2️⃣',
    options: LEGS_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Chó có 4 chân, nhưng máy lại xếp nhầm vào Nhóm 2 chân vì góc chụp!'
  },
  {
    id: 16, title: 'Nhận diện gà trong vườn', rule: 'Phân loại theo tên loài', image: lChicken,
    imageAlt: 'Gà trong vườn', output: 'duck', outputLabel: 'Vịt', outputEmoji: '🦆',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Đây là con Gà có mào đỏ và mỏ nhọn, nhưng máy lại nhầm sang con Vịt!'
  },
  {
    id: 17, title: 'Đặc điểm của mèo', rule: 'Phân loại theo đặc điểm riêng', image: mCat,
    imageAlt: 'Mèo vằn', output: 'dog-trait', outputLabel: '4 chân, mõm dài, thích gặm xương', outputEmoji: '🦴',
    options: TRAIT_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Đây là chú Mèo (ria mép dài, leo trèo giỏi), máy lại nhầm sang đặc điểm của Chó!'
  },
  {
    id: 18, title: 'Tiếng kêu của gà', rule: 'Phân loại theo tiếng kêu', image: dChicken,
    imageAlt: 'Gà trống', output: 'quack', outputLabel: 'Tiếng "Cạp cạp"', outputEmoji: '🗣️',
    options: SOUND_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Gà trống gáy "Ò ó o", còn "Cạp cạp" là tiếng của vịt. Máy đã trả lời sai!'
  },
  {
    id: 19, title: 'Chú vịt vàng', rule: 'Phân loại theo tên loài', image: kDuck,
    imageAlt: 'Vịt đang bơi', output: 'cat', outputLabel: 'Mèo', outputEmoji: '🐱',
    options: SPECIES_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Đây là chú Vịt đang bơi, không phải Mèo. Máy đã nhận diện sai!'
  },
  {
    id: 20, title: 'Đặc điểm của chú chó', rule: 'Phân loại theo đặc điểm riêng', image: eDog,
    imageAlt: 'Chó trắng', output: 'chicken-trait', outputLabel: '2 chân, có mào đỏ, mỏ nhọn', outputEmoji: '👑',
    options: TRAIT_OPTIONS, machineCorrect: false, judgment: 'wrong',
    explanation: 'Chú chó có 4 chân và mõm dài, không có mào đỏ hay mỏ nhọn. Máy đã phân loại sai!'
  }
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomChallenges(count = 5) {
  const correctPool = shuffle(QUESTION_BANK.filter(q => q.machineCorrect));
  const wrongPool = shuffle(QUESTION_BANK.filter(q => !q.machineCorrect));
  const wrongCount = Math.min(wrongPool.length, Math.random() < 0.5 ? 2 : 3);
  const correctCount = Math.min(correctPool.length, count - wrongCount);
  return shuffle([
    ...correctPool.slice(0, correctCount),
    ...wrongPool.slice(0, wrongCount)
  ]);
}

export const getClass = (id) => CLASSES.find(c => c.id === id);
