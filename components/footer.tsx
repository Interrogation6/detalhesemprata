import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto py-8 md:py-12 px-4">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <h3 className="luxury-title text-lg">Detalhe Prata</h3>
            <p className="text-sm text-muted-foreground">Joias em prata de alta qualidade para todas as ocasiões.</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Produtos</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/produtos?categoria=aneis" className="text-muted-foreground hover:text-foreground">
                  Anéis
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=brincos" className="text-muted-foreground hover:text-foreground">
                  Brincos
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=colares" className="text-muted-foreground hover:text-foreground">
                  Colares
                </Link>
              </li>
              <li>
                <Link href="/produtos?categoria=pulseiras" className="text-muted-foreground hover:text-foreground">
                  Pulseiras
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Institucional</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/sobre" className="text-muted-foreground hover:text-foreground">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link href="/contato" className="text-muted-foreground hover:text-foreground">
                  Contato
                </Link>
              </li>
              <li>
                <Link href="/politica-privacidade" className="text-muted-foreground hover:text-foreground">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="text-muted-foreground hover:text-foreground">
                  Termos de Uso
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Atendimento</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/faq" className="text-muted-foreground hover:text-foreground">
                  Perguntas Frequentes
                </Link>
              </li>
              <li>
                <Link href="/trocas-devolucoes" className="text-muted-foreground hover:text-foreground">
                  Trocas e Devoluções
                </Link>
              </li>
              <li>
                <Link href="/entrega" className="text-muted-foreground hover:text-foreground">
                  Entrega
                </Link>
              </li>
              <li>
                <Link href="/garantia" className="text-muted-foreground hover:text-foreground">
                  Garantia
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Detalhe Prata. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  )
}