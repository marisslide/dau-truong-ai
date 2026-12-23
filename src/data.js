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

export const TRAINING_SAMPLES = [
  { id: 'a', label: 'cat', src: aCat, caption: 'Ảnh a – mèo' },
  { id: 'b', label: 'dog', src: bDog, caption: 'Ảnh b – chó' },
  { id: 'c', label: 'duck', src: cDuck, caption: 'Ảnh c – vịt' },
  { id: 'd', label: 'chicken', src: dChicken, caption: 'Ảnh d – gà' },
  { id: 'e', label: 'dog', src: eDog, caption: 'Ảnh e – chó' },
  { id: 'g', label: 'chicken', src: gChicken, caption: 'Ảnh g – gà' },
  { id: 'h', label: 'duck', src: hDuck, caption: 'Ảnh h – vịt' },
  { id: 'i', label: 'cat', src: iCat, caption: 'Ảnh i – mèo' },
  { id: 'k', label: 'duck', src: kDuck, caption: 'Ảnh k – vịt' },
  { id: 'l', label: 'chicken', src: lChicken, caption: 'Ảnh l – gà' },
  { id: 'm', label: 'cat', src: mCat, caption: 'Ảnh m – mèo' },
  { id: 'n', label: 'dog', src: nDog, caption: 'Ảnh n – chó' }
];

export const CHALLENGES = [
  {
    id: 1, title: 'Tìm đúng tên loài', rule: 'Phân loại theo tên loài', image: eDog,
    imageAlt: 'Chó trắng đang nằm', groundTruth: 'dog', output: 'dog', outputLabel: 'Chó',
    options: [{ value: 'dog', label: 'Chó', emoji: '🐶' }, { value: 'cat', label: 'Mèo', emoji: '🐱' }, { value: 'chicken', label: 'Gà', emoji: '🐓' }, { value: 'duck', label: 'Vịt', emoji: '🦆' }],
    machineCorrect: true, judgment: 'correct', explanation: 'Hình ảnh là một chú chó và máy cũng phân loại vào nhóm chó. Máy đã phân loại đúng.'
  },
  {
    id: 2, title: 'Máy có thể nhầm không?', rule: 'Phân loại theo tên loài', image: aCat,
    imageAlt: 'Mèo lông sáng màu', groundTruth: 'cat', output: 'dog', outputLabel: 'Chó',
    options: [{ value: 'dog', label: 'Chó', emoji: '🐶' }, { value: 'cat', label: 'Mèo', emoji: '🐱' }, { value: 'chicken', label: 'Gà', emoji: '🐓' }, { value: 'duck', label: 'Vịt', emoji: '🦆' }],
    machineCorrect: false, judgment: 'wrong', explanation: 'Hình ảnh thực tế là mèo nhưng máy lại trả lời chó. Máy có thể phân loại nhầm.'
  },
  {
    id: 3, title: 'AI nhìn số chân', rule: 'Phân loại theo số lượng chân', image: cDuck,
    imageAlt: 'Vịt trắng đang đứng', groundTruth: 'two-legs', output: 'two-legs', outputLabel: 'Nhóm 2 chân',
    options: [{ value: 'two-legs', label: 'Nhóm 2 chân', emoji: '🐾' }, { value: 'four-legs', label: 'Nhóm 4 chân', emoji: '🐾' }, { value: 'three-legs', label: 'Nhóm 3 chân', emoji: '🦶' }, { value: 'unknown', label: 'Chưa xác định', emoji: '❔' }],
    machineCorrect: true, judgment: 'correct', explanation: 'Vịt có hai chân. Máy đã xếp đúng vào nhóm 2 chân.'
  },
  {
    id: 4, title: 'AI tìm đặc điểm chung', rule: 'Phân loại theo đặc điểm chung', image: dChicken,
    imageAlt: 'Gà trống nhiều màu sắc', groundTruth: 'feathers-beak', output: 'feathers-beak', outputLabel: 'Có lông vũ và có mỏ',
    options: [{ value: 'feathers-beak', label: 'Có lông vũ và có mỏ', emoji: '🪶' }, { value: 'fur', label: 'Có lông mao', emoji: '🐾' }, { value: 'fins', label: 'Có vây', emoji: '🐟' }, { value: 'shell', label: 'Có vỏ cứng', emoji: '🐢' }],
    machineCorrect: true, judgment: 'correct', explanation: 'Gà có lông vũ và có mỏ. Đây là những đặc điểm chung giúp nhận biết nhóm động vật.'
  },
  {
    id: 5, title: 'Thử thách hình ảnh mới', rule: 'Phân loại theo tên loài', image: '/fish.svg',
    imageAlt: 'Cá vàng đang bơi', groundTruth: 'other', output: 'duck', outputLabel: 'Vịt',
    options: [{ value: 'dog', label: 'Chó', emoji: '🐶' }, { value: 'cat', label: 'Mèo', emoji: '🐱' }, { value: 'chicken', label: 'Gà', emoji: '🐓' }, { value: 'duck', label: 'Vịt', emoji: '🦆' }],
    machineCorrect: false, judgment: 'wrong', explanation: 'Đây là cá vàng, không phải vịt. Máy chưa được học về cá nên có thể nhầm với một loài khác.'
  }
];

export const getClass = (id) => CLASSES.find(c => c.id === id);
