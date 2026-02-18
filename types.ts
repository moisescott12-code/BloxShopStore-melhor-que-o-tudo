
export interface BloxAccount {
  id: string;
  title: string;
  game: string;
  level: number | string;
  fruit?: string; // Mantido para compatibilidade com Blox Fruits
  price: number;
  items: string[];
  description: string;
  image: string;
  isPremium?: boolean;
}

export enum AccountCategory {
  ALL = 'Todos',
  MAX_LEVEL = 'Level Max',
  RARE_ITEMS = 'Itens Raros',
  BUDGET = 'Econômicas',
  PREMIUM = 'Premium'
}

export interface ValuationResult {
  estimatedPrice: number;
  reasoning: string;
  tier: string;
}
