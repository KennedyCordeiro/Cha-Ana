"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Gift as GiftIcon,
  Link2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Undo2,
  Upload,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  cn,
  exportGiftsToCsv,
  formatPhone,
  parseCsvGifts,
  sanitizeHttpUrl,
} from "@/lib/utils";
import { GIFT_CATEGORIES, type Gift } from "@/types/gift";

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "reserved"
  >("all");

  // Modal: Adicionar presente
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Cozinha");
  const [newUrl, setNewUrl] = useState("");

  // Modal: Editar presente / Link de exemplo
  const [editingGift, setEditingGift] = useState<Gift | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editUrl, setEditUrl] = useState("");

  // Modal: Editar reserva (nome/telefone)
  const [editingReservationGift, setEditingReservationGift] =
    useState<Gift | null>(null);
  const [resName, setResName] = useState("");
  const [resPhone, setResPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchGifts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/gifts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao carregar presentes.");
      setGifts(data.gifts ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao carregar lista.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGifts();
  }, [fetchGifts]);

  const categories = useMemo(() => {
    const set = new Set([...GIFT_CATEGORIES, ...gifts.map((g) => g.category)]);
    return Array.from(set)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [gifts]);

  const stats = useMemo(() => {
    const total = gifts.length;
    const reserved = gifts.filter((g) => g.isReserved).length;
    return {
      total,
      reserved,
      available: total - reserved,
    };
  }, [gifts]);

  const filteredGifts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gifts.filter((gift) => {
      const matchesSearch =
        !q ||
        gift.name.toLowerCase().includes(q) ||
        gift.category.toLowerCase().includes(q) ||
        (gift.reservedBy?.name ?? "").toLowerCase().includes(q) ||
        (gift.reservedBy?.phone ?? "").toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "all" || gift.category === categoryFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "reserved" && gift.isReserved) ||
        (statusFilter === "available" && !gift.isReserved);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [gifts, search, categoryFilter, statusFilter]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/gifts/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao popular lista.");

      if (data.seeded) {
        toast.success(data.message);
        await fetchGifts();
      } else {
        toast.info(data.message);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao popular lista inicial.",
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleAddGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory,
          exampleUrl: newUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao adicionar item.");

      setGifts((prev) => [...prev, data.gift]);
      setAddOpen(false);
      setNewName("");
      setNewUrl("");
      toast.success("Presente adicionado com sucesso!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao adicionar presente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openEditGiftModal = (gift: Gift) => {
    setEditingGift(gift);
    setEditName(gift.name);
    setEditCategory(gift.category);
    setEditUrl(gift.exampleUrl ?? "");
  };

  const handleSaveGiftEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGift) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/gifts/${editingGift._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          category: editCategory,
          exampleUrl: editUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao atualizar presente.");

      setGifts((prev) =>
        prev.map((g) => (g._id === editingGift._id ? data.gift : g)),
      );
      setEditingGift(null);
      toast.success("Presente atualizado!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao salvar alterações.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openReservationModal = (gift: Gift) => {
    setEditingReservationGift(gift);
    setResName(gift.reservedBy?.name ?? "");
    setResPhone(gift.reservedBy?.phone ?? "");
  };

  const handleSaveReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReservationGift) return;
    if (!resName.trim() || !resPhone.trim()) {
      toast.error("Informe o nome e o telefone do convidado.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/gifts/${editingReservationGift._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isReserved: true,
          reservedBy: {
            name: resName.trim(),
            phone: resPhone.trim(),
            reservedAt:
              editingReservationGift.reservedBy?.reservedAt ??
              new Date().toISOString(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao atualizar reserva.");

      setGifts((prev) =>
        prev.map((g) => (g._id === editingReservationGift._id ? data.gift : g)),
      );
      setEditingReservationGift(null);
      toast.success("Reserva atualizada com sucesso!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao salvar reserva.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReleaseGift = async (gift: Gift) => {
    try {
      const res = await fetch(`/api/gifts/${gift._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "release" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao liberar presente.");

      setGifts((prev) => prev.map((g) => (g._id === gift._id ? data.gift : g)));
      toast.success(`"${gift.name}" está disponível novamente.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao liberar item.",
      );
    }
  };

  const handleDeleteGift = async (gift: Gift) => {
    if (!window.confirm(`Deseja realmente excluir "${gift.name}"?`)) return;

    try {
      const res = await fetch(`/api/gifts/${gift._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao excluir item.");

      setGifts((prev) => prev.filter((g) => g._id !== gift._id));
      toast.success("Presente removido da lista.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao excluir presente.",
      );
    }
  };

  const handleExportCsv = () => {
    if (gifts.length === 0) {
      toast.info("Não há presentes para exportar.");
      return;
    }

    const csv = exportGiftsToCsv(gifts);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `lista-cha-de-casa-nova-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Planilha CSV exportada!");
  };

  const handleImportCsvFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const items = parseCsvGifts(text);

      if (items.length === 0) {
        toast.error(
          "Nenhum item válido encontrado no CSV. Use colunas como Nome, Categoria e Link.",
        );
        return;
      }

      const res = await fetch("/api/gifts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao importar planilha.");

      toast.success(data.message);
      await fetchGifts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao importar CSV.",
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-16">
      {/* Cabeçalho Admin */}
      <header className="sticky top-0 z-30 border-b border-[#E6DFD5] bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#C86D51] uppercase">
              Painel Administrativo
            </p>
            <h1 className="text-xl font-semibold text-[#2D2A26] sm:text-2xl">
              Gerenciamento do Chá de Casa Nova Ana Lucia
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchGifts}>
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              Atualizar
            </Button>
            <Button variant="outline" size="sm" onClick={onLogout}>
              <LogOut className="h-4 w-4" />
              Sair / Trocar usuário
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Cards de Resumo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#706A63]">
                Total de Presentes
              </CardTitle>
              <GiftIcon className="h-4 w-4 text-[#5B7065]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#2D2A26]">{stats.total}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#706A63]">
                Disponíveis
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-[#5B7065]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#5B7065]">
                {stats.available}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#706A63]">
                Reservados
              </CardTitle>
              <UserCheck className="h-4 w-4 text-[#C86D51]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#C86D51]">
                {stats.reserved}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Barra de Ações */}
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Adicionar presente
              </Button>

              <Button
                variant="terracotta"
                onClick={handleSeed}
                disabled={seeding}>
                <Database className="h-4 w-4" />
                {seeding ? "Populando..." : "Popular lista inicial (89 itens)"}
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleImportCsvFile}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                Importar CSV
              </Button>

              <Button variant="outline" onClick={handleExportCsv}>
                <Download className="h-4 w-4" />
                Exportar CSV
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                <Input
                  placeholder="Buscar item ou convidado..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="w-full sm:w-44">
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas categorias</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-40">
                <Select
                  value={statusFilter}
                  onValueChange={(v) =>
                    setStatusFilter(v as "all" | "available" | "reserved")
                  }>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos status</SelectItem>
                    <SelectItem value="available">Disponíveis</SelectItem>
                    <SelectItem value="reserved">Reservados</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabela de Presentes */}
        <Card className="overflow-hidden">
          {loading ? (
            <PageLoader message="Carregando lista de presentes..." />
          ) : filteredGifts.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center">
              <GiftIcon className="h-10 w-10 text-[#8C857B]" />
              <p className="text-sm font-medium text-[#2D2A26]">
                {gifts.length === 0
                  ? 'Nenhum presente cadastrado ainda. Clique em "Popular lista inicial (89 itens)" para começar.'
                  : "Nenhum presente encontrado com os filtros aplicados."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Presente</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Quem Escolheu</TableHead>
                  <TableHead>Link de Exemplo</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGifts.map((gift) => (
                  <TableRow key={gift._id}>
                    <TableCell className="font-medium">{gift.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{gift.category}</Badge>
                    </TableCell>
                    <TableCell>
                      {gift.isReserved ? (
                        <Badge variant="mine">Reservado</Badge>
                      ) : (
                        <Badge variant="available">Disponível</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {gift.isReserved && gift.reservedBy ? (
                        <div className="space-y-0.5 text-xs">
                          <p className="font-semibold text-[#2D2A26]">
                            {gift.reservedBy.name}
                          </p>
                          <p className="text-[#706A63]">
                            {gift.reservedBy.phone}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-[#8C857B]">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {sanitizeHttpUrl(gift.exampleUrl) ? (
                        <a
                          href={sanitizeHttpUrl(gift.exampleUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#5B7065] hover:underline">
                          <ExternalLink className="h-3.5 w-3.5" />
                          Abrir link
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openEditGiftModal(gift)}
                          className="inline-flex items-center gap-1 text-xs text-[#8C857B] hover:text-[#2D2A26] cursor-pointer">
                          <Link2 className="h-3.5 w-3.5" />
                          Adicionar link
                        </button>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditGiftModal(gift)}
                          title="Editar item / link de exemplo">
                          <Pencil className="h-3.5 w-3.5" />
                          <span className="hidden xl:inline">Editar</span>
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openReservationModal(gift)}
                          title="Editar ou atribuir reserva">
                          <UserCheck className="h-3.5 w-3.5" />
                          <span className="hidden xl:inline">Reserva</span>
                        </Button>

                        {gift.isReserved && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReleaseGift(gift)}
                            title="Deixar livre novamente"
                            className="border-[#C86D51]/40 text-[#A45238] hover:bg-[#C86D51]/10">
                            <Undo2 className="h-3.5 w-3.5" />
                            <span className="hidden xl:inline">Liberar</span>
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteGift(gift)}
                          title="Excluir presente"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </main>

      {/* Modal: Adicionar novo presente */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar novo presente</DialogTitle>
            <DialogDescription>
              Cadastre um item manualmente na lista do Chá de Casa Nova.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddGift} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Nome do presente
              </label>
              <Input
                placeholder="Ex: Cafeteira elétrica"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Categoria
              </label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Link de exemplo (opcional)
              </label>
              <Input
                type="url"
                placeholder="https://..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Salvando..." : "Adicionar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar presente e link de exemplo */}
      <Dialog
        open={Boolean(editingGift)}
        onOpenChange={(open) => !open && setEditingGift(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar presente</DialogTitle>
            <DialogDescription>
              Atualize o nome, categoria ou link de exemplo do item.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveGiftEdit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Nome do presente
              </label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Categoria
              </label>
              <Select value={editCategory} onValueChange={setEditCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Link de exemplo (URL)
              </label>
              <Input
                type="url"
                placeholder="https://..."
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingGift(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Salvando..." : "Salvar alterações"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal: Editar dados de reserva */}
      <Dialog
        open={Boolean(editingReservationGift)}
        onOpenChange={(open) => !open && setEditingReservationGift(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar reserva</DialogTitle>
            <DialogDescription>
              Gerencie quem escolheu:{" "}
              <strong>{editingReservationGift?.name}</strong>
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveReservation} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Nome e Sobrenome
              </label>
              <Input
                placeholder="Nome do convidado"
                value={resName}
                onChange={(e) => setResName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5B554E]">
                Telefone (WhatsApp)
              </label>
              <Input
                placeholder="(00) 00000-0000"
                value={resPhone}
                onChange={(e) => setResPhone(formatPhone(e.target.value))}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingReservationGift(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Salvando..." : "Salvar reserva"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
