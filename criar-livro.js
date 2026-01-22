const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

async function criarLivroColorir() {
    try {
        // Criar novo documento PDF
        const pdfDoc = await PDFDocument.create();
        
        // Lista de arquivos na ordem
        const arquivos = ['Capa.png'];
        for (let i = 1; i <= 30; i++) {
            arquivos.push(`Pag${i.toString().padStart(2, '0')}.png`);
        }
        arquivos.push('Contracapa.png');
        
        console.log('Processando imagens...');
        
        for (const arquivo of arquivos) {
            const caminhoImagem = path.join(__dirname, arquivo);
            
            if (fs.existsSync(caminhoImagem)) {
                // Ler imagem
                const imagemBytes = fs.readFileSync(caminhoImagem);
                
                // Incorporar imagem no PDF
                const imagem = await pdfDoc.embedPng(imagemBytes);
                
                // Criar nova página
                const pagina = pdfDoc.addPage();
                const { width, height } = pagina.getSize();
                
                // Calcular dimensões mantendo proporção
                const imgDims = imagem.scale(Math.min(width / imagem.width, height / imagem.height));
                
                // Centralizar imagem
                const x = (width - imgDims.width) / 2;
                const y = (height - imgDims.height) / 2;
                
                // Desenhar imagem na página
                pagina.drawImage(imagem, {
                    x: x,
                    y: y,
                    width: imgDims.width,
                    height: imgDims.height,
                });
                
                console.log(`✓ ${arquivo} adicionado`);
            } else {
                console.log(`✗ ${arquivo} não encontrado`);
            }
        }
        
        // Salvar PDF
        const pdfBytes = await pdfDoc.save();
        const arquivoPdf = path.join(__dirname, 'Livro_Colorir_QAGoods.pdf');
        fs.writeFileSync(arquivoPdf, pdfBytes);
        
        console.log(`\n🎉 Livro criado com sucesso: ${arquivoPdf}`);
        console.log(`📄 Total de páginas: ${pdfDoc.getPageCount()}`);
        
    } catch (error) {
        console.error('Erro ao criar livro:', error.message);
    }
}

criarLivroColorir();