export type Priority = "Baixa" | "Média" | "Alta";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface CardItem {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  date: string;
  status: string;
}

export interface BoardColumn {
  id: string;
  title: string;
  cards: CardItem[];
}

export interface Board {
  id: string;
  name: string;
  icon: string;
  columns: BoardColumn[];
}

export interface DailyTask {
  id: string;
  title: string;
  done: boolean;
}

export interface AppData {
  users: User[];
  boardsByUser: Record<string, Board[]>;
  dailyTasksByUser: Record<string, DailyTask[]>;
}
