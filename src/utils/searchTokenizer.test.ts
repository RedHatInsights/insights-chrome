import { createSearchTokenizer } from './searchTokenizer';

describe('createSearchTokenizer', () => {
  const tokenize = (text: string) => createSearchTokenizer().tokenize(text);

  it('keeps Chinese, Japanese and Korean words', () => {
    expect(tokenize('角色')).toEqual(['角色']);
    expect(tokenize('グループ')).toEqual(['グループ']);
    expect(tokenize('사용자 관리')).toEqual(['사용자', '관리']);
  });

  it('lowercases and folds Latin accents', () => {
    expect(tokenize('Rôles Écran')).toEqual(['roles', 'ecran']);
  });

  it('keeps Japanese voiced kana intact', () => {
    expect(tokenize('ガイド')).toEqual(['ガイド']);
  });

  it('indexes French elisions whole and by their parts', () => {
    expect(tokenize('Vue d’ensemble')).toEqual(['vue', 'd’ensemble', 'd', 'ensemble']);
  });

  it('indexes hostnames whole and by their parts', () => {
    expect(tokenize('https://docs.example.com/')).toEqual(['https', 'docs.example.com', 'docs', 'example', 'com']);
  });

  it('drops punctuation and duplicates', () => {
    expect(tokenize('Roles, roles!')).toEqual(['roles']);
  });
});
