'use client';

import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { MapPin, QrCode, FileText, Loader2, ShoppingCart, CheckCircle2, Lock } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useCart } from "@/contexts/cart-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import Image from 'next/image';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";

// Carrega o Stripe com a chave pública definida no .env.local
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

// --- TIPOS ---
interface Endereco {
    id: number;
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
    complemento?: string;
}

// --- COMPONENTES DE PAGAMENTO ---

const CreditCardForm = ({ amount, onRequestFinish }: { amount: number, onRequestFinish: (method: string) => void }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;
        setLoading(true);
        // Simulação de processamento
        setTimeout(() => {
            setLoading(false);
            onRequestFinish('Cartao de Credito');
        }, 1000);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
                <Label>Dados do Cartão</Label>
                <div className="p-3 rounded-md border bg-background">
                    <CardElement options={{ style: { base: { fontSize: '14px', color: '#333' } } }} />
                </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2 h-4 w-4"/> : "Revisar Pedido"}
            </Button>
        </form>
    );
};

const PixPayment = ({ onRequestFinish }: { onRequestFinish: (method: string) => void }) => (
    <div className="flex flex-col items-center space-y-4 pt-6 text-center">
        <div className="bg-white p-2 rounded border">
             <QrCode className="h-24 w-24 text-black" />
        </div>
        <p className="text-sm text-muted-foreground">Escaneie o QR Code para finalizar.</p>
        <Button onClick={() => onRequestFinish('PIX')} className="w-full">Confirmar Pagamento Pix</Button>
    </div>
);

const BoletoPayment = ({ onRequestFinish }: { onRequestFinish: (method: string) => void }) => (
    <div className="flex flex-col items-center space-y-4 pt-6 text-center">
        <FileText className="h-16 w-16 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Gere o boleto para finalizar.</p>
        <Button onClick={() => onRequestFinish('Boleto')} className="w-full">Gerar Boleto</Button>
    </div>
);

// --- PÁGINA PRINCIPAL ---

export default function CheckoutPage() {
  const { cart, isLoading, clearCart } = useCart();
  const { usuario } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cartao de Credito");

  // Estados para Endereço
  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [enderecoSelecionadoId, setEnderecoSelecionadoId] = useState<number | null>(null);
  const [loadingEnderecos, setLoadingEnderecos] = useState(true);

  // 1. BUSCAR DADOS DO USUÁRIO (Rota corrigida para /perfil)
  useEffect(() => {
    const fetchUserData = async () => {
        if (!usuario) return;

        try {
            // CORREÇÃO: Usando a rota que funciona (200 OK nos logs)
            const response = await api.get('/usuarios/perfil'); 
            
            const data = response.data;
            const listaEnderecos: Endereco[] = [];

            // Extrai os endereços dependendo se é PF ou PJ
            if (data.endereco) {
                listaEnderecos.push(data.endereco);
            }
            if (data.enderecoEntrega) {
                listaEnderecos.push(data.enderecoEntrega);
            }
            if (data.enderecoEmpresa) {
                // Opcional: permitir enviar para o endereço da empresa também
                listaEnderecos.push(data.enderecoEmpresa);
            }

            setEnderecos(listaEnderecos);
            
            // Seleciona o primeiro endereço automaticamente
            if (listaEnderecos.length > 0) {
                setEnderecoSelecionadoId(listaEnderecos[0].id);
            }
        } catch (error) {
            console.error("Erro ao buscar endereços", error);
            toast({
                title: "Atenção",
                description: "Não foi possível carregar seus endereços.",
                variant: "destructive"
            });
        } finally {
            setLoadingEnderecos(false);
        }
    };

    fetchUserData();
  }, [usuario, toast]);

  // --- HANDLERS ---
  const handleRequestFinish = (method: string) => {
    if (!enderecoSelecionadoId) {
        toast({
            title: "Endereço Obrigatório",
            description: "Por favor, selecione um endereço de entrega.",
            variant: "destructive"
        });
        return;
    }
    setPaymentMethod(method);
    setIsConfirmOpen(true);
  };

  const handleConfirmOrder = async () => {
    if (!cart || !enderecoSelecionadoId) return;
    setProcessing(true);

    try {
        const payload = {
            valor: cart.subtotal, 
            frete: cart.valorFrete,
            metodoPagamento: paymentMethod,
            codigoPagamento: `SIM-${Date.now()}`,
            status: 'Pagamento aprovado',
            usuarioId: null, // O backend identifica pelo token
            email: usuario?.sub, 
            listaId: cart.id,
            cupomCodigo: cart.cupomCodigo,
            enderecoId: enderecoSelecionadoId // ENVIA O ID DO ENDEREÇO
        };

        await api.post('/pedidos', payload);
        
        await clearCart(); 
        setIsConfirmOpen(false);
        
        toast({
            title: "Sucesso!",
            description: "Pedido realizado com sucesso.",
            variant: "default" 
        });

        router.push('/perfil'); 

    } catch (error: any) {
        console.error(error);
        toast({
            title: "Erro",
            description: error.response?.data?.message || "Erro ao processar o pedido.",
            variant: "destructive"
        });
    } finally {
        setProcessing(false);
    }
  };

  // --- RENDERIZAÇÃO ---
  if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8"/></div>;
  
  if (!cart || cart.itens.length === 0) return (
    <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <ShoppingCart className="h-12 w-12 text-muted-foreground"/>
        <h2 className="text-xl font-semibold">Carrinho Vazio</h2>
        <Link href="/"><Button>Voltar às compras</Button></Link>
    </div>
  );

  return (
    <div className="container py-10 px-4 md:px-8">
        {/* MODAL DE CONFIRMAÇÃO */}
        <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <CheckCircle2 className="text-green-600 h-5 w-5"/> Confirmar Pedido?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2">
                        <p>Total a pagar: <strong>R$ {cart.total.toFixed(2)}</strong></p>
                        <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded text-xs text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                            ⚠️ <strong>Modo Simulação:</strong> O pedido será gerado e o estoque descontado, mas nenhum valor real será cobrado.
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={processing}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={(e) => { e.preventDefault(); handleConfirmOrder(); }} disabled={processing} className="bg-primary text-primary-foreground">
                        {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "FINALIZAR PEDIDO"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <h1 className="text-3xl font-bold mb-8 font-serif">Checkout</h1>
        
        <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                
                {/* Card 1: Endereço de Entrega */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5"/> Endereço de Entrega
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loadingEnderecos ? (
                            <div className="flex justify-center p-4"><Loader2 className="animate-spin h-6 w-6 text-muted-foreground"/></div>
                        ) : enderecos.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground">
                                <p>Nenhum endereço cadastrado.</p>
                                <Link href="/perfil" className="text-primary underline text-sm mt-2 block">Ir para Perfil Cadastrar</Link>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {enderecos.map((end) => (
                                    <div 
                                        key={end.id} 
                                        onClick={() => setEnderecoSelecionadoId(end.id)}
                                        className={`relative p-4 border rounded-lg cursor-pointer transition-all flex items-start gap-3 ${
                                            enderecoSelecionadoId === end.id 
                                            ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                                            : 'border-border hover:border-primary/50'
                                        }`}
                                    >
                                        <div className={`mt-1 h-4 w-4 rounded-full border flex items-center justify-center ${
                                            enderecoSelecionadoId === end.id ? 'border-primary' : 'border-muted-foreground'
                                        }`}>
                                            {enderecoSelecionadoId === end.id && <div className="h-2 w-2 rounded-full bg-primary"/>}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{end.rua}, {end.numero} {end.complemento ? `- ${end.complemento}` : ''}</p>
                                            <p className="text-xs text-muted-foreground">{end.bairro} - {end.cidade}/{end.estado}</p>
                                            <p className="text-xs text-muted-foreground">CEP: {end.cep}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Card 2: Itens */}
                <Card>
                    <CardHeader><CardTitle>Resumo dos Itens</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        {cart.itens.map((item) => (
                            <div key={item.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 bg-gray-100 rounded overflow-hidden relative">
                                        <Image src={item.imagemUrl || "/placeholder.png"} alt={item.nomeProduto} fill className="object-cover"/>
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">{item.nomeProduto}</p>
                                        <p className="text-xs text-muted-foreground">Qtd: {item.quantidade} {item.tamanho && `| Tam: ${item.tamanho}`}</p>
                                    </div>
                                </div>
                                <p className="font-semibold text-sm">R$ {item.subtotal.toFixed(2)}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Card 3: Pagamento */}
                <Card>
                    <CardHeader><CardTitle>Pagamento</CardTitle><CardDescription>Ambiente de Teste (Stripe Simulado)</CardDescription></CardHeader>
                    <CardContent>
                        <Elements stripe={stripePromise}>
                            <Tabs defaultValue="card" onValueChange={setPaymentMethod}>
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="card">Cartão</TabsTrigger>
                                    <TabsTrigger value="pix">Pix</TabsTrigger>
                                    <TabsTrigger value="boleto">Boleto</TabsTrigger>
                                </TabsList>
                                <TabsContent value="card"><CreditCardForm amount={cart.total} onRequestFinish={handleRequestFinish}/></TabsContent>
                                <TabsContent value="pix"><PixPayment onRequestFinish={handleRequestFinish}/></TabsContent>
                                <TabsContent value="boleto"><BoletoPayment onRequestFinish={handleRequestFinish}/></TabsContent>
                            </Tabs>
                        </Elements>
                    </CardContent>
                </Card>
            </div>

            {/* Sidebar: Totais */}
            <div className="space-y-6">
                <Card className="bg-muted/30 sticky top-20">
                    <CardHeader><CardTitle>Total a Pagar</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between text-sm"><span>Subtotal</span><span>R$ {cart.subtotal.toFixed(2)}</span></div>
                        {cart.desconto > 0 && <div className="flex justify-between text-sm text-green-600"><span>Desconto</span><span>- R$ {cart.desconto.toFixed(2)}</span></div>}
                        <div className="flex justify-between text-sm"><span>Frete</span><span>R$ {cart.valorFrete.toFixed(2)}</span></div>
                        <Separator className="my-2"/>
                        <div className="flex justify-between font-bold text-lg"><span>Total</span><span>R$ {cart.total.toFixed(2)}</span></div>
                    </CardContent>
                    <CardFooter className="text-xs text-muted-foreground justify-center">
                        <Lock className="h-3 w-3 mr-1"/> Check-out Seguro
                    </CardFooter>
                </Card>
            </div>
        </div>
    </div>
  );
}