"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  Gift as GiftIcon,
  Heart,
  LogOut,
  PartyPopper,
  RefreshCw,
  Search,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { GiftLinkPreviewImage } from "@/components/GiftLinkPreviewImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn, normalizePhone, sanitizeHttpUrl } from "@/lib/utils";
import type { GuestSession } from "@/types/auth";
import type { Gift, GiftFilterStatus } from "@/types/gift";

interface GuestGiftListProps {
  session: GuestSession;
  onLogout: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.035,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" as const },
  },
};

export function GuestGiftList({ session, onLogout }: GuestGiftListProps) {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<GiftFilterStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [releaseGift, setReleaseGift] = useState<Gift | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [celebratingGiftName, setCelebratingGiftName] = useState<string | null>(
    null,
  );

  const guestPhoneNormalized = normalizePhone(session.phone);

  const fetchGifts = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/gifts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao carregar lista");
      setGifts(data.gifts ?? []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os presentes.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGifts();
  }, [fetchGifts]);

  const categories = useMemo(() => {
    const set = new Set(gifts.map((g) => g.category).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [gifts]);

  const isChosenByMe = useCallback(
    (gift: Gift) => {
      if (!gift.isReserved || !gift.reservedBy?.phone) return false;
      return normalizePhone(gift.reservedBy.phone) === guestPhoneNormalized;
    },
    [guestPhoneNormalized],
  );

  const stats = useMemo(() => {
    const total = gifts.length;
    const reserved = gifts.filter((g) => g.isReserved).length;
    const mine = gifts.filter((g) => isChosenByMe(g)).length;
    const percent = total > 0 ? Math.round((reserved / total) * 100) : 0;
    return { total, reserved, available: total - reserved, mine, percent };
  }, [gifts, isChosenByMe]);

  const filteredGifts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gifts.filter((gift) => {
      const matchesSearch =
        !q ||
        gift.name.toLowerCase().includes(q) ||
        gift.category.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "all" || gift.category === categoryFilter;

      let matchesStatus = true;
      if (statusFilter === "available") matchesStatus = !gift.isReserved;
      else if (statusFilter === "reserved") matchesStatus = gift.isReserved;
      else if (statusFilter === "mine") matchesStatus = isChosenByMe(gift);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [gifts, search, categoryFilter, statusFilter, isChosenByMe]);

  const handleConfirmReserve = async () => {
    if (!selectedGift) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/gifts/${selectedGift._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reserve",
          reservedBy: {
            name: session.name,
            phone: session.phone,
          },
        }),
      });

      const data = await res.json();

      if (res.status === 409) {
        toast.warning(
          data.error ||
            "Este presente acabou de ser escolhido por outro convidado!",
        );
        setSelectedGift(null);
        await fetchGifts(true);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Não foi possível reservar o presente.");
      }

      setGifts((prev) =>
        prev.map((g) => (g._id === selectedGift._id ? data.gift : g)),
      );
      setCelebratingGiftName(selectedGift.name);
      setSelectedGift(null);
      // toast.success("Presente escolhido com sucesso! Muito obrigado!");

      setTimeout(() => {
        setCelebratingGiftName(null);
      }, 3200);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao reservar presente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRelease = async () => {
    if (!releaseGift) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/gifts/${releaseGift._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "release" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Não foi possível liberar o presente.");
      }
      setGifts((prev) =>
        prev.map((g) => (g._id === releaseGift._id ? data.gift : g)),
      );
      setReleaseGift(null);
      toast.success("Presente liberado novamente para a lista.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao liberar presente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = session.name.split(" ")[0];

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Banner comemorativo ao reservar */}
      <AnimatePresence>
        {celebratingGiftName && (
          <motion.div
            initial={{ opacity: 0, y: -32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            className="fixed top-4 right-4 left-4 z-50 mx-auto max-w-md rounded-2xl border border-[#5B7065]/30 bg-white p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5B7065]/15 text-[#5B7065]">
                <PartyPopper className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2D2A26]">
                  Obrigado pelo carinho, {firstName}!
                </p>
                <p className="text-xs text-[#706A63]">
                  Você reservou:{" "}
                  <strong className="text-[#5B7065]">
                    {celebratingGiftName}
                  </strong>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cabeçalho */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-wider text-terracotta uppercase">
                Chá de Casa Nova Ana Lucia
              </p>
              <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                Olá, {firstName}!
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchGifts()}
                title="Atualizar lista">
                <RefreshCw
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
                <span className="hidden sm:inline">Atualizar</span>
              </Button>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
                <span>Sair / Trocar usuário</span>
              </Button>
            </div>
          </div>

          {/* Barra de Progresso */}
          <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
            <div className="mb-2 flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-foreground">
                Progresso da lista:{" "}
                <strong className="text-primary">{stats.reserved}</strong> de{" "}
                <strong>{stats.total}</strong> presentes escolhidos
              </span>
              <span className="font-semibold text-primary">
                {stats.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-xl bg-secondary">
              <motion.div
                className="h-full rounded-xl bg-gradient-to-r from-primary to-terracotta"
                initial={{ width: 0 }}
                animate={{ width: `${stats.percent}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Filtros e Busca */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Filtros rápidos */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Todos (${stats.total})` },
                { id: "available", label: `Disponíveis (${stats.available})` },
                { id: "reserved", label: `Escolhidos (${stats.reserved})` },
                { id: "mine", label: `Meus Presentes (${stats.mine})` },
              ] as { id: GiftFilterStatus; label: string }[]
            ).map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={statusFilter === item.id ? "default" : "outline"}
                onClick={() => setStatusFilter(item.id)}
                className="rounded-xl">
                {item.label}
              </Button>
            ))}
          </div>

          {/* Busca + Categoria */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
              <Input
                placeholder="Buscar presente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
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
          </div>
        </div>

        {/* Conteúdo */}
        {loading ? (
          <PageLoader message="Carregando lista de presentes..." />
        ) : filteredGifts.length === 0 ? (
          <Card className="py-14 text-center">
            <CardContent className="flex flex-col items-center gap-3">
              <GiftIcon className="h-10 w-10 text-[#8C857B]" />
              <p className="text-base font-medium text-[#2D2A26]">
                Nenhum presente encontrado para os filtros selecionados.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setStatusFilter("all");
                }}>
                Limpar filtros
              </Button>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredGifts.map((gift) => {
              const mine = isChosenByMe(gift);
              const safeExampleUrl = sanitizeHttpUrl(gift.exampleUrl);

              return (
                <motion.div key={gift._id} variants={cardVariants} layout>
                  <Card
                    className={cn(
                      "flex h-full items-center gap-5 rounded-3xl p-5 transition-all duration-200",
                      mine
                        ? "border-terracotta/50 bg-surface-highlight ring-1 ring-terracotta/20"
                        : gift.isReserved
                          ? "border-border bg-surface-muted/80 opacity-85"
                          : "border-border bg-surface shadow-sm hover:-translate-y-0.5 hover:shadow-md",
                    )}>
                    <GiftLinkPreviewImage
                      url={safeExampleUrl}
                      alt={gift.name}
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
                      <div>
                        <h3
                          className={cn(
                            "line-clamp-2 text-lg font-semibold leading-snug text-foreground sm:text-xl",
                            gift.isReserved && !mine && "text-muted",
                          )}>
                          {gift.name}
                        </h3>

                        <p className="mt-1 text-sm text-muted">
                          {gift.category}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-nowrap items-center justify-between gap-1.5 overflow-x-auto">
                        {mine ? (
                          <Badge
                            variant="mine"
                            className="shrink-0 whitespace-nowrap px-2.5 py-1 text-[11px] sm:text-xs">
                            <Heart className="h-3 w-3 fill-current" />
                            Você escolheu
                          </Badge>
                        ) : gift.isReserved ? (
                          <Badge
                            variant="reserved"
                            className="shrink-0 whitespace-nowrap px-2.5 py-1 text-[11px] sm:text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-muted-light" />
                            Já escolhido
                          </Badge>
                        ) : (
                          <Badge
                            variant="available"
                            className="shrink-0 whitespace-nowrap px-2.5 py-1 text-[11px] sm:text-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            Disponível
                          </Badge>
                        )}

                        <div className="flex shrink-0 flex-nowrap items-center gap-1.5">
                          {safeExampleUrl && (
                            <Button
                              size="sm"
                              asChild
                              className="h-8 shrink-0 whitespace-nowrap rounded-xl bg-primary px-3 text-[11px] font-medium text-white hover:bg-primary-hover sm:text-xs">
                              <a
                                href={safeExampleUrl}
                                target="_blank"
                                rel="noopener noreferrer">
                                <ExternalLink className="h-3.5 w-3.5" />
                                Ver exemplo
                              </a>
                            </Button>
                          )}

                          {mine ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setReleaseGift(gift)}
                              className="h-8 shrink-0 whitespace-nowrap rounded-xl border-terracotta/40 px-3 text-[11px] font-medium text-terracotta-deep hover:bg-terracotta/10 sm:text-xs">
                              <Undo2 className="h-3.5 w-3.5" />
                              Liberar
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant={
                                gift.isReserved ? "secondary" : "default"
                              }
                              disabled={gift.isReserved}
                              onClick={() => setSelectedGift(gift)}
                              className={cn(
                                "h-8 shrink-0 whitespace-nowrap rounded-xl px-3 text-[11px] font-medium sm:text-xs",
                                !gift.isReserved &&
                                  "bg-foreground text-white hover:bg-foreground/90",
                              )}>
                              {!gift.isReserved && (
                                <GiftIcon className="h-3 w-3" />
                              )}
                              {gift.isReserved
                                ? "Escolhido"
                                : "Escolher Presente"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </main>

      {/* Modal de confirmação de reserva */}
      <Dialog
        open={Boolean(selectedGift)}
        onOpenChange={(open) => !open && setSelectedGift(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar escolha do presente</DialogTitle>
            <DialogDescription>
              Você está reservando este item para o nosso Chá de Casa Nova:
            </DialogDescription>
          </DialogHeader>

          {selectedGift && (
            <div className="rounded-xl border border-[#E6DFD5] bg-[#FAF9F6] p-4">
              <p className="text-xs font-medium text-[#5B7065] uppercase">
                {selectedGift.category}
              </p>
              <p className="mt-1 text-base font-semibold text-[#2D2A26]">
                {selectedGift.name}
              </p>
              <p className="mt-2 text-xs text-[#706A63]">
                Reservado por: <strong>{session.name}</strong> ({session.phone})
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedGift(null)}
              disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmReserve} disabled={submitting}>
              {submitting ? "Confirmando..." : "Confirmar presente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmação para liberar presente */}
      <Dialog
        open={Boolean(releaseGift)}
        onOpenChange={(open) => !open && setReleaseGift(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Liberar presente</DialogTitle>
            <DialogDescription>
              Deseja cancelar sua reserva de{" "}
              <strong>{releaseGift?.name}</strong>? Ele ficará disponível para
              outro convidado escolher.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReleaseGift(null)}
              disabled={submitting}>
              Manter minha escolha
            </Button>
            <Button
              variant="terracotta"
              onClick={handleConfirmRelease}
              disabled={submitting}>
              {submitting ? "Liberando..." : "Sim, liberar presente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
