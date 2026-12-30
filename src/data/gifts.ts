import type { CreateGiftInput } from "@/types/gift";

/**
 * Lista inicial com os 89 itens individuais do Chá de Casa Nova.
 * Cada entrada representa uma unidade individual no MongoDB.
 */
export const INITIAL_GIFTS: CreateGiftInput[] = [
  // 1-10
  { name: "Garrafa de café 1,5 L", category: "Cozinha" },
  { name: "Garrafa de café 1L", category: "Cozinha" },
  { name: "Chaleira de fazer café 2L", category: "Cozinha" },
  { name: "Chaleira de fazer café 2L", category: "Cozinha" },
  {
    name: "Conjunto de mantimentos de vidro – 3 unidades",
    category: "Cozinha",
  },
  {
    name: "Conjunto de mantimentos de vidro – 5 unidades",
    category: "Cozinha",
  },
  { name: "Panela de pressão 7 L", category: "Cozinha" },
  { name: "Panela de pressão 4,5 L", category: "Cozinha" },
  {
    name: "Kit de conchas: 3 colheres grandes + escorredor de feijão",
    category: "Cozinha",
  },
  {
    name: "Faca grande para carne + tábua de madeira e de plástico",
    category: "Cozinha",
  },
  // 11-20
  { name: "Sanduicheira", category: "Eletros" },
  { name: "Multiprocessador", category: "Eletros" },
  {
    name: "Kit lixeira inox banheiro + 2 tapetes de porta",
    category: "Casa & Limpeza",
  },
  {
    name: "Kit lixeira inox banheiro + 2 tapetes de porta",
    category: "Casa & Limpeza",
  },
  {
    name: "Kit lixeira inox banheiro + 2 tapetes de porta",
    category: "Casa & Limpeza",
  },
  {
    name: "Kit lixeira inox banheiro + 2 tapetes de porta",
    category: "Casa & Limpeza",
  },
  { name: "Kit com 3 frigideiras", category: "Cozinha" },
  { name: "Frigideira grande com tampa de vidro", category: "Cozinha" },
  {
    name: "Cuscuzeira média + escorredor de macarrão e de arroz",
    category: "Cozinha",
  },
  { name: "Kit de panelas grande", category: "Cozinha" },
  // 21-30
  { name: "Kit de panelas grande", category: "Cozinha" },
  { name: "Bacia de alumínio pequena e média", category: "Cozinha" },
  { name: "Bacia de alumínio pequena e média", category: "Cozinha" },
  { name: "Travessa de vidro grande", category: "Mesa Posta" },
  { name: "Travessa de vidro grande", category: "Mesa Posta" },
  { name: "Boleira de vidro", category: "Mesa Posta" },
  { name: "Jogo de copos + jarra de vidro", category: "Mesa Posta" },
  { name: "Jogo de copos + jarra de vidro", category: "Mesa Posta" },
  { name: "Jogo de copos + jarra de vidro", category: "Mesa Posta" },
  { name: "Kit de taças (Meia Dúzia)", category: "Mesa Posta" },
  // 31-40
  { name: "Kit de taças (Meia Dúzia)", category: "Mesa Posta" },
  { name: "Kit de taças (Meia Dúzia)", category: "Mesa Posta" },
  { name: "Kit de xícaras transparentes (Meia Dúzia)", category: "Mesa Posta" },
  { name: "Kit de xícaras transparentes (Meia Dúzia)", category: "Mesa Posta" },
  { name: "Kit de xícaras transparentes (Meia Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  // 41-50
  { name: "Kit de pratos fundos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de pratos rasos brancos (Dúzia)", category: "Mesa Posta" },
  { name: "Duas dúzias de panos de prato", category: "Cozinha" },
  { name: "Duas dúzias de panos de prato", category: "Cozinha" },
  { name: "Kit de limpeza: rodo + vassoura + pá", category: "Casa & Limpeza" },
  // 51-60
  { name: "Kit de limpeza: rodo + vassoura + pá", category: "Casa & Limpeza" },
  { name: "Lixeira grande para cozinha", category: "Casa & Limpeza" },
  { name: "Lixeira grande para cozinha", category: "Casa & Limpeza" },
  { name: "Kit de faqueiro inox", category: "Mesa Posta" },
  { name: "Kit de faqueiro inox", category: "Mesa Posta" },
  { name: "Kit de faqueiro inox", category: "Mesa Posta" },
  { name: "Kit de faqueiro inox", category: "Mesa Posta" },
  { name: "Air Fryer", category: "Eletros" },
  { name: "Ventilador de pé", category: "Eletros" },
  { name: "Ventilador de pé", category: "Eletros" },
  // 61-70
  { name: "Kit de copos grandes (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de copos grandes (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de copos grandes (Dúzia)", category: "Mesa Posta" },
  { name: "Kit de copos grandes (Dúzia)", category: "Mesa Posta" },
  { name: "Liquidificador", category: "Eletros" },
  { name: "Colcha de casal acolchoada", category: "Cama & Banho" },
  { name: "Colcha de casal acolchoada", category: "Cama & Banho" },
  { name: "Kit Travessa com tampa", category: "Mesa Posta" },
  { name: "Kit Travessa com tampa", category: "Mesa Posta" },
  { name: "Kit Travessa sem tampa", category: "Mesa Posta" },
  // 71-80
  { name: "Kit Travessa sem tampa", category: "Mesa Posta" },
  { name: "Micro-ondas", category: "Eletros" },
  { name: "Rede", category: "Cama & Banho" },
  { name: "Rede", category: "Cama & Banho" },
  { name: "Rede", category: "Cama & Banho" },
  { name: "Rede", category: "Cama & Banho" },
  { name: "Kit de toalhas brancas", category: "Cama & Banho" },
  { name: "Kit de toalhas brancas", category: "Cama & Banho" },
  { name: "Kit de toalhas brancas", category: "Cama & Banho" },
  { name: "Kit de toalhas brancas", category: "Cama & Banho" },
  // 81-89
  { name: "Dúzia de colheres inox", category: "Mesa Posta" },
  { name: "Dúzia de colheres inox", category: "Mesa Posta" },
  { name: "Kit c/ 3 depósitos grandes (plástico)", category: "Cozinha" },
  { name: "Kit c/ 3 depósitos médios (plástico)", category: "Cozinha" },
  { name: "Kit para sobremesa", category: "Mesa Posta" },
  { name: "Kit para sobremesa", category: "Mesa Posta" },
  { name: "Kit depósito vidro c/ tampa", category: "Cozinha" },
  { name: "Kit depósito vidro c/ tampa", category: "Cozinha" },
  { name: "Kit depósito vidro c/ tampa", category: "Cozinha" },
];
