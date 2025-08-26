
export interface Player {
  id: number;
  first_name: string;
  second_name: string;
  web_name: string;
  now_cost: number;
  form: string;
  total_points: number;
  points_per_game: string;
  selected_by_percent: string;
  team: number;
  element_type: number;
  status: 'a' | 'd' | 'i' | 'u' | 's'; // available, doubt, injured, unavailable, suspended
  minutes: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  bonus: number;
  ict_index: string;
  yellow_cards: number;
  red_cards: number;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
}

export interface Position {
  id: number;
  plural_name_short: string;
  singular_name_short: string;
}

export interface Event {
    id: number;
    name: string;
    deadline_time: string;
    is_current: boolean;
    is_next: boolean;
}

export interface Fixture {
    id: number;
    event: number; // gameweek id
    kickoff_time: string;
    team_h: number; // home team id
    team_a: number; // away team id
    team_h_difficulty: number;
    team_a_difficulty: number;
}

export interface FPLData {
  elements: Player[];
  teams: Team[];
  element_types: Position[];
  events: Event[];
}

export interface SuggestedPlayer {
  id: number;
  web_name: string;
  team_id: number;
  position_id: number;
  cost: number;
  form: number;
}

export interface SuggestedSquad {
  starting_11: SuggestedPlayer[];
  substitutes: SuggestedPlayer[];
  total_cost: number;
  total_form: number;
}