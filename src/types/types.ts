export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export interface LocationRef {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: CharacterGender;
  origin: LocationRef;
  location: LocationRef;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharactersInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: CharactersInfo;
  results: Character[];
}
export type PaginationProps = {
  info: CharactersInfo;
  page: number;
  search?: string;
};
export type CharactersSearch = { page: number; search?: string };
export type SearchFormProps = {
  initialValue?: string;
  onSearch: (value: string) => void;
};
