import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { addBoard, getCurrentUser, getUserBoards, getUserDailyTasks, logoutUser, saveUserBoards, saveUserDailyTasks } from "@/lib/productivity-storage";
import { Board, CardItem, DailyTask, Priority, User } from "@/types/productivity";
import { Plus, Search, Trash2 } from "lucide-react";

const createId = () => crypto.randomUUID();

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);
  const [selectedBoardId, setSelectedBoardId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Priority>("all");

  const [boardName, setBoardName] = useState("");
  const [boardIcon, setBoardIcon] = useState("🗂️");

  const [newColumn, setNewColumn] = useState("");
  const [newCard, setNewCard] = useState({ title: "", description: "", priority: "Média" as Priority, date: "" });
  const [newDailyTask, setNewDailyTask] = useState("");

  useEffect(() => {
    const authUser = getCurrentUser();
    if (!authUser) {
      navigate("/login");
      return;
    }

    setUser(authUser);
    const loadedBoards = getUserBoards(authUser.id);
    const loadedTasks = getUserDailyTasks(authUser.id);
    setBoards(loadedBoards);
    setDailyTasks(loadedTasks);
    setSelectedBoardId(loadedBoards[0]?.id ?? "");
  }, [navigate]);

  const selectedBoard = useMemo(() => boards.find((board) => board.id === selectedBoardId), [boards, selectedBoardId]);

  const filteredColumns = useMemo(() => {
    if (!selectedBoard) return [];

    return selectedBoard.columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) => {
        const matchesSearch = [card.title, card.description].join(" ").toLowerCase().includes(search.toLowerCase());
        const matchesPriority = priorityFilter === "all" || card.priority === priorityFilter;
        return matchesSearch && matchesPriority;
      }),
    }));
  }, [selectedBoard, search, priorityFilter]);

  const dailyProgress = dailyTasks.length ? Math.round((dailyTasks.filter((task) => task.done).length / dailyTasks.length) * 100) : 0;

  const allCards = boards.flatMap((board) => board.columns.flatMap((column) => column.cards));
  const doneCards = boards.flatMap((board) => board.columns.find((column) => column.id === "done")?.cards ?? []);

  const saveBoardsState = (nextBoards: Board[]) => {
    if (!user) return;
    setBoards(nextBoards);
    saveUserBoards(user.id, nextBoards);
  };

  const saveDailyTasksState = (nextTasks: DailyTask[]) => {
    if (!user) return;
    setDailyTasks(nextTasks);
    saveUserDailyTasks(user.id, nextTasks);
  };

  const handleCreateBoard = (event: FormEvent) => {
    event.preventDefault();
    if (!boardName.trim() || !user) return;

    addBoard(user.id, boardName, boardIcon || "🗂️");
    const nextBoards = getUserBoards(user.id);
    setBoards(nextBoards);
    setSelectedBoardId(nextBoards[nextBoards.length - 1]?.id ?? "");
    setBoardName("");
    setBoardIcon("🗂️");
  };

  const handleAddColumn = (event: FormEvent) => {
    event.preventDefault();
    if (!newColumn.trim() || !selectedBoard) return;

    const nextBoards = boards.map((board) =>
      board.id !== selectedBoard.id
        ? board
        : {
            ...board,
            columns: [...board.columns, { id: createId(), title: newColumn.trim(), cards: [] }],
          },
    );

    saveBoardsState(nextBoards);
    setNewColumn("");
  };

  const handleAddCard = (columnId: string, event: FormEvent) => {
    event.preventDefault();
    if (!selectedBoard || !newCard.title.trim()) return;

    const card: CardItem = {
      id: createId(),
      title: newCard.title,
      description: newCard.description,
      priority: newCard.priority,
      date: newCard.date,
      status: columnId,
    };

    const nextBoards = boards.map((board) =>
      board.id !== selectedBoard.id
        ? board
        : {
            ...board,
            columns: board.columns.map((column) =>
              column.id === columnId ? { ...column, cards: [...column.cards, card] } : column,
            ),
          },
    );

    saveBoardsState(nextBoards);
    setNewCard({ title: "", description: "", priority: "Média", date: "" });
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    if (!selectedBoard) return;

    const nextBoards = boards.map((board) =>
      board.id !== selectedBoard.id
        ? board
        : {
            ...board,
            columns: board.columns.map((column) =>
              column.id === columnId
                ? {
                    ...column,
                    cards: column.cards.filter((card) => card.id !== cardId),
                  }
                : column,
            ),
          },
    );

    saveBoardsState(nextBoards);
  };

  const handleDropCard = (targetColumnId: string, payload: string) => {
    if (!selectedBoard) return;
    const [sourceColumnId, cardId] = payload.split("::");

    const sourceColumn = selectedBoard.columns.find((column) => column.id === sourceColumnId);
    const movedCard = sourceColumn?.cards.find((card) => card.id === cardId);

    if (!movedCard) return;

    const nextBoards = boards.map((board) => {
      if (board.id !== selectedBoard.id) return board;

      return {
        ...board,
        columns: board.columns.map((column) => {
          if (column.id === sourceColumnId) {
            return { ...column, cards: column.cards.filter((card) => card.id !== cardId) };
          }

          if (column.id === targetColumnId) {
            return {
              ...column,
              cards: [...column.cards, { ...movedCard, status: targetColumnId }],
            };
          }

          return column;
        }),
      };
    });

    saveBoardsState(nextBoards);
  };

  if (!user) return null;

  return (
    <main className="min-h-screen p-4 md:p-8">
      <section className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Olá, {user.name}</h1>
            <p className="text-muted-foreground">Seu sistema pessoal de organização estilo Trello.</p>
          </div>
          <Button variant="outline" className="min-h-11" onClick={() => { logoutUser(); navigate('/login'); }}>
            Sair
          </Button>
        </header>

        <Tabs defaultValue="boards" className="space-y-5">
          <TabsList>
            <TabsTrigger value="boards">Quadros</TabsTrigger>
            <TabsTrigger value="planning">Planejamento Diário</TabsTrigger>
            <TabsTrigger value="progress">Progresso</TabsTrigger>
          </TabsList>

          <TabsContent value="boards" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              {boards.map((board) => (
                <Card
                  key={board.id}
                  onClick={() => setSelectedBoardId(board.id)}
                  className={`cursor-pointer transition ${selectedBoardId === board.id ? "border-primary" : "border-white/10"}`}
                >
                  <CardHeader>
                    <CardTitle className="text-xl">{board.icon} {board.name}</CardTitle>
                    <CardDescription>{board.columns.reduce((acc, column) => acc + column.cards.length, 0)} cartões</CardDescription>
                  </CardHeader>
                </Card>
              ))}

              <Dialog>
                <DialogTrigger asChild>
                  <Card className="border-dashed border-white/20 cursor-pointer hover:border-primary transition">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2"><Plus className="h-5 w-5" /> Criar Novo Quadro</CardTitle>
                    </CardHeader>
                  </Card>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Novo quadro</DialogTitle>
                  </DialogHeader>
                  <form className="space-y-4" onSubmit={handleCreateBoard}>
                    <div className="space-y-2">
                      <Label htmlFor="board-name">Nome</Label>
                      <Input id="board-name" value={boardName} onChange={(event) => setBoardName(event.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="board-icon">Emoji</Label>
                      <Input id="board-icon" value={boardIcon} onChange={(event) => setBoardIcon(event.target.value)} />
                    </div>
                    <Button type="submit" className="w-full">Criar</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {selectedBoard && (
              <section className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cartões" />
                  </div>
                  <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as "all" | Priority)}>
                    <SelectTrigger className="w-full md:w-[220px]">
                      <SelectValue placeholder="Prioridade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas prioridades</SelectItem>
                      <SelectItem value="Alta">Alta</SelectItem>
                      <SelectItem value="Média">Média</SelectItem>
                      <SelectItem value="Baixa">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <form onSubmit={handleAddColumn} className="flex gap-2">
                  <Input placeholder="Adicionar nova coluna" value={newColumn} onChange={(e) => setNewColumn(e.target.value)} />
                  <Button type="submit">Adicionar</Button>
                </form>

                <div className="grid gap-4 lg:grid-cols-4">
                  {filteredColumns.map((column) => (
                    <Card
                      key={column.id}
                      className="border-white/10 min-h-[260px]"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        const payload = event.dataTransfer.getData("text/plain");
                        handleDropCard(column.id, payload);
                      }}
                    >
                      <CardHeader>
                        <CardTitle className="text-base flex items-center justify-between gap-2">
                          <span>{column.title}</span>
                          <Badge variant="secondary">{column.cards.length}</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {column.cards.length === 0 && (
                          <p className="text-xs text-muted-foreground border border-dashed rounded-lg p-3 text-center">Coluna vazia. Arraste um card para cá.</p>
                        )}
                        {column.cards.map((card) => (
                          <article
                            key={card.id}
                            draggable
                            onDragStart={(event) => event.dataTransfer.setData("text/plain", `${column.id}::${card.id}`)}
                            className="bg-muted rounded-xl p-3 border border-white/10 space-y-2 hover:border-primary transition"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold">{card.title}</h4>
                              <button onClick={() => handleDeleteCard(column.id, card.id)} className="text-destructive" aria-label="Deletar card">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="text-sm text-muted-foreground">{card.description || "Sem descrição"}</p>
                            <div className="flex gap-2 flex-wrap">
                              <Badge>{card.priority}</Badge>
                              {card.date && <Badge variant="outline">{card.date}</Badge>}
                            </div>
                          </article>
                        ))}

                        <form onSubmit={(event) => handleAddCard(column.id, event)} className="space-y-2 border border-dashed border-white/20 rounded-lg p-2">
                          <Input placeholder="Título" value={newCard.title} onChange={(event) => setNewCard((prev) => ({ ...prev, title: event.target.value }))} />
                          <Textarea placeholder="Descrição" value={newCard.description} onChange={(event) => setNewCard((prev) => ({ ...prev, description: event.target.value }))} />
                          <Select value={newCard.priority} onValueChange={(value) => setNewCard((prev) => ({ ...prev, priority: value as Priority }))}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Alta">Alta</SelectItem>
                              <SelectItem value="Média">Média</SelectItem>
                              <SelectItem value="Baixa">Baixa</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input type="date" value={newCard.date} onChange={(event) => setNewCard((prev) => ({ ...prev, date: event.target.value }))} />
                          <Button type="submit" className="w-full">Criar cartão</Button>
                        </form>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="planning" className="space-y-4">
            <Card className="border-white/10">
              <CardHeader>
                <CardTitle>Planejamento Diário</CardTitle>
                <CardDescription>Defina as tarefas do dia e acompanhe seu progresso.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form
                  className="flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!newDailyTask.trim()) return;
                    saveDailyTasksState([...dailyTasks, { id: createId(), title: newDailyTask, done: false }]);
                    setNewDailyTask("");
                  }}
                >
                  <Input placeholder="Nova tarefa de hoje" value={newDailyTask} onChange={(e) => setNewDailyTask(e.target.value)} />
                  <Button type="submit">Adicionar</Button>
                </form>

                <div className="space-y-2">
                  {dailyTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between rounded-lg border border-white/10 p-3">
                      <label className="flex items-center gap-2">
                        <Checkbox
                          checked={task.done}
                          onCheckedChange={(checked) => {
                            saveDailyTasksState(dailyTasks.map((item) => (item.id === task.id ? { ...item, done: Boolean(checked) } : item)));
                          }}
                        />
                        <span className={task.done ? "line-through text-muted-foreground" : ""}>{task.title}</span>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Progresso do dia: {dailyProgress}%</p>
                  <Progress value={dailyProgress} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress">
            <Card className="border-white/10">
              <CardHeader>
                <CardTitle>Visão de Progresso</CardTitle>
                <CardDescription>Resumo das suas entregas e problemas resolvidos.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid md:grid-cols-3 gap-3">
                  <Card className="bg-muted/40">
                    <CardHeader>
                      <CardDescription>Tarefas concluídas hoje</CardDescription>
                      <CardTitle>{dailyTasks.filter((task) => task.done).length}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card className="bg-muted/40">
                    <CardHeader>
                      <CardDescription>Problemas resolvidos</CardDescription>
                      <CardTitle>{doneCards.length}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card className="bg-muted/40">
                    <CardHeader>
                      <CardDescription>Total de cartões</CardDescription>
                      <CardTitle>{allCards.length}</CardTitle>
                    </CardHeader>
                  </Card>
                </div>
                <div>
                  <p className="mb-2 text-sm text-muted-foreground">Taxa de resolução geral</p>
                  <Progress value={allCards.length ? (doneCards.length / allCards.length) * 100 : 0} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
    </main>
  );
};

export default Dashboard;
