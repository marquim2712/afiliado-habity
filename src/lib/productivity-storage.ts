import { AppData, Board, DailyTask, User } from "@/types/productivity";

const DATA_KEY = "habity_productivity_data_v1";
const SESSION_KEY = "habity_productivity_session_v1";

const defaultColumns = [
  { id: "problems", title: "📥 Problemas / Ideias", cards: [] },
  { id: "in-progress", title: "🔄 Em andamento", cards: [] },
  { id: "waiting", title: "⏳ Aguardando", cards: [] },
  { id: "done", title: "✅ Concluído", cards: [] },
];

const defaultBoards = [
  { name: "Estudos", icon: "📚" },
  { name: "Trabalho", icon: "💼" },
  { name: "Problemas para Resolver", icon: "🧠" },
  { name: "Projetos", icon: "🚀" },
  { name: "Vida Pessoal", icon: "🏠" },
];

const createId = () => crypto.randomUUID();

const createInitialData = (): AppData => ({
  users: [],
  boardsByUser: {},
  dailyTasksByUser: {},
});

export const getData = (): AppData => {
  const raw = localStorage.getItem(DATA_KEY);
  if (!raw) {
    const initial = createInitialData();
    localStorage.setItem(DATA_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(raw) as AppData;
  } catch {
    const initial = createInitialData();
    localStorage.setItem(DATA_KEY, JSON.stringify(initial));
    return initial;
  }
};

export const saveData = (data: AppData) => {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
};

export const registerUser = (name: string, email: string, password: string): User | null => {
  const data = getData();
  const exists = data.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  if (exists) return null;

  const user: User = { id: createId(), name, email, password };
  data.users.push(user);
  data.boardsByUser[user.id] = defaultBoards.map((board) => ({
    id: createId(),
    name: board.name,
    icon: board.icon,
    columns: defaultColumns.map((column) => ({ ...column, cards: [] })),
  }));
  data.dailyTasksByUser[user.id] = [];

  saveData(data);
  return user;
};

export const loginUser = (email: string, password: string): User | null => {
  const data = getData();
  const user = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
  if (!user) return null;

  localStorage.setItem(SESSION_KEY, user.id);
  return user;
};

export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): User | null => {
  const data = getData();
  const userId = localStorage.getItem(SESSION_KEY);
  if (!userId) return null;

  return data.users.find((user) => user.id === userId) ?? null;
};

export const setSession = (userId: string) => {
  localStorage.setItem(SESSION_KEY, userId);
};

export const getUserBoards = (userId: string): Board[] => {
  return getData().boardsByUser[userId] ?? [];
};

export const saveUserBoards = (userId: string, boards: Board[]) => {
  const data = getData();
  data.boardsByUser[userId] = boards;
  saveData(data);
};

export const getUserDailyTasks = (userId: string): DailyTask[] => {
  return getData().dailyTasksByUser[userId] ?? [];
};

export const saveUserDailyTasks = (userId: string, tasks: DailyTask[]) => {
  const data = getData();
  data.dailyTasksByUser[userId] = tasks;
  saveData(data);
};

export const addBoard = (userId: string, name: string, icon: string) => {
  const boards = getUserBoards(userId);
  boards.push({
    id: createId(),
    name,
    icon,
    columns: defaultColumns.map((column) => ({ ...column, cards: [] })),
  });
  saveUserBoards(userId, boards);
};
