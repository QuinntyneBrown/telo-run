/** Given names only, from varied cultures. They belong to nobody in particular, and no well-known athlete's is here. */
export const fieldNames = {
  arabic: ['Layla', 'Omar', 'Nadia', 'Karim', 'Salma'],
  chinese: ['Mei', 'Jun', 'Lan', 'Wei', 'Xia'],
  eastAfrican: ['Zawadi', 'Juma', 'Neema', 'Baraka', 'Amani'],
  japanese: ['Haruka', 'Kenta', 'Yuki', 'Sora', 'Aiko'],
  latinAmerican: ['Mateo', 'Camila', 'Thiago', 'Luciana', 'Ximena'],
  maori: ['Aroha', 'Tane', 'Maia', 'Nikau', 'Anahera'],
  nordic: ['Freja', 'Anders', 'Ingrid', 'Eirik', 'Solveig'],
  persian: ['Darya', 'Kian', 'Parisa', 'Arash', 'Shirin'],
  polish: ['Zofia', 'Marek', 'Hania', 'Piotr', 'Ola'],
  southAsian: ['Anjali', 'Rohan', 'Kavya', 'Vikram', 'Priya'],
  westAfrican: ['Amara', 'Kofi', 'Adaeze', 'Kwame', 'Folake'],
  westernEuropean: ['Elise', 'Hugo', 'Clara', 'Bruno', 'Noor'],
} as const satisfies Record<string, readonly string[]>;
