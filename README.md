Verifica pra mim se ta tudo em ordem com os requisitos que ela pediu e com aquele email de dicas para envio,
ela comentou que caso tenha sido usado alguma tecnologia que não foi ensinada por ela, seja justificada.

pra rodar o codiguin, vou passar um tutoras.

criar um arquivo '.env' dentro da pasta backend-biblioteca, depois disso, lá dentro, coloca algo como isso

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=biblioteca_db (isso aqui vc precisa criar um db dentro do pg, com esse nome, se for outro troca aqui tbm)
DB_USER=postgres (ou o user q vc definiu)
DB_PASSWORD= tua senha rsrs

# Sessão/JWT
JWT_SECRET=minha_chave_secreta

sim, vc vai precisar baixar o postgres pra rodar o baguga, após isso, pra instalar as dependencias, o package.json ta sendo enviado pra ti,
então no terminal, seleciona a pasta raiz do projeto, não baixa na pasta só de back ou só de front que da xabu (eu acho). basta digitar 

npm install

vai baixar tudo dboa
fora isso pra inicializar o projeto, abre 2 terminais, um pra iniciar o back e outro pro front, no do back digita

node server

e no front

npm run dev

qualquer xabu me chama dai, é nois

treS