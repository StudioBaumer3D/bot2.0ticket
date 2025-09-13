// bot.js
import 'dotenv/config';
import { Client, GatewayIntentBits, Partials, ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [Partials.Channel]
});

// IDs de cargos e categorias (adicione conforme seu servidor)
const CATEGORY_TICKETS_ID = '1416450247798034433';
const ADMIN_ROLE_ID = '1416450311429685333';

client.once('ready', () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
});

// Comando para enviar o menu de tickets
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() && !interaction.isStringSelectMenu() && !interaction.isButton()) return;

    // Menu de seleção
    if (interaction.isChatInputCommand()) {
        if (interaction.commandName === 'ticket') {
            const embed = new EmbedBuilder()
                .setTitle('Criador de Ticket')
                .setDescription('• Está precisando de suporte? Selecione a categoria do ticket abaixo e aguarde pacientemente.')
                .setImage('https://cdn.discordapp.com/attachments/1416448587222749184/1416450438529814618/OVER_ROLEPLAY.png?ex=68c6e3c4&is=68c59244&hm=85624a2bb3d68389f9d57a65f0fb68ad91637540af552e01266de2a73bad7a68&') // Coloque a imagem que você enviou
                .setColor('#00FFFF')
                .setFooter({ text: 'Sistema de Ticket Manager Bot' });

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId('ticket_select')
                .setPlaceholder('Selecione a categoria do ticket...')
                .addOptions([
                    {
                        label: 'TICKET BOTS',
                        description: 'Abrir um ticket para tratar sobre bots.',
                        value: 'ticket_bots'
                    },
                    {
                        label: 'TICKET ROUPAS/BANNERS',
                        description: 'Abrir um ticket para tratar sobre roupas/banners.',
                        value: 'ticket_roupas'
                    }
                ]);

            const row = new ActionRowBuilder().addComponents(selectMenu);

            await interaction.reply({ embeds: [embed], components: [row] });
        }
    }

    // Quando usuário seleciona a categoria
    if (interaction.isStringSelectMenu()) {
        if (interaction.customId === 'ticket_select') {
            const category = interaction.values[0];
            const guild = interaction.guild;

            // Criar canal de ticket
            const ticketChannel = await guild.channels.create({
                name: `ticket-${interaction.user.username}`,
                type: 0, // GUILD_TEXT
                parent: CATEGORY_TICKETS_ID,
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: ['ViewChannel']
                    },
                    {
                        id: interaction.user.id,
                        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
                    },
                    {
                        id: ADMIN_ROLE_ID,
                        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
                    }
                ]
            });

            // Embed de boas-vindas no ticket
            const ticketEmbed = new EmbedBuilder()
                .setTitle('Ticket de Suporte')
                .setDescription(`Olá <@${interaction.user.id}>! Um membro da equipe estará com você em breve.\n\n**Categoria:** ${category.toUpperCase()}`)
                .setColor('#00FFFF')
                .setFooter({ text: `Sistema de Tickets - Manager Bot` });

            // Botões administrativos
            const buttons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('painel_admin')
                    .setLabel('Painel Administrativo')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('fechar_ticket')
                    .setLabel('Sair do Ticket')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId('notificar_usuario')
                    .setLabel('Notificar Usuário')
                    .setStyle(ButtonStyle.Success)
            );

            await ticketChannel.send({ content: `<@${interaction.user.id}> <@&${ADMIN_ROLE_ID}>`, embeds: [ticketEmbed], components: [buttons] });
            await interaction.reply({ content: `✅ Seu ticket foi criado em ${ticketChannel}`, ephemeral: true });
        }
    }

    // Botões administrativos
    if (interaction.isButton()) {
        if (interaction.customId === 'fechar_ticket') {
            await interaction.channel.delete().catch(err => console.log(err));
        } else if (interaction.customId === 'notificar_usuario') {
            await interaction.reply({ content: '🔔 Usuário notificado!', ephemeral: true });
        } else if (interaction.customId === 'painel_admin') {
            await interaction.reply({ content: '🛠️ Painel Administrativo aberto!', ephemeral: true });
        }
    }
});

// Comando para registrar o /ticket
client.on('ready', async () => {
    const data = [
        {
            name: 'ticket',
            description: 'Abre o menu de tickets'
        }
    ];

    const guild = client.guilds.cache.get('1416447234500726868'); // substitua pelo ID do servidor
    if (guild) {
        await guild.commands.set(data);
        console.log('Comando /ticket registrado!');
    }
});

client.login(process.env.TOKEN);
