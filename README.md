# Sable Looks

A no-code editor for the look of tagged blocks in SillyTavern replies.

Many presets make the model write parts of a reply inside tags: `<plan>`, `<info>`, `<stats>` and so on. To make such a block pretty you normally write a regex with HTML and CSS by hand. Sable Looks does that for you: type the name of the tag, move the knobs, watch the live preview, press one button.

The menu is in English and Russian. Tested on SillyTavern 1.19.

[По-русски](#ru)

| In chat | The panel |
| --- | --- |
| ![Styled blocks in a chat message](docs/blocks.png) | ![The settings panel](docs/panel.png) |

## Install

1. In SillyTavern, open **Extensions → Install extension**, paste this repository's URL and install.
2. Reload SillyTavern.
3. Open **Extensions → Sable Looks**.

## Quick start

1. Open a chat where the model already writes your tag.
2. Type the tag's name without brackets, for example `plan`, and press **+ Add tag**. The preview takes the block from the last reply.
3. Move the knobs. Nothing in your chat changes yet.
4. Press **Save & apply to chat**.

Add as many tags as you like; each one has its own look.

## What you can set

- **Behaviour.** Switch a tag off without deleting it: its look is kept, its scripts go away until you switch it on. An open box, a card that opens on tap, a block folded under a button, or hidden. A card can show the first lines of the block on top, or your own text with everything else hidden until you tap. What the model sees: always, only in the last N replies, or never.
- **Box and text.** Colour, gradient, corners, frame, shadow, glass blur, size. Fonts: a list of built-in ones, any font your tavern or theme already has (by name), or your own font file.
- **Title.** The first line as a title: left or centred, capitals, small caps, thin lines at the sides, an ornament.
- **Lines.** Each line as a cell, 1 to 4 in a row or as wide as its text. `Label: value` splits into a label and a value. One-line blocks can be split by `|`. Bars for values like `45%` and `199/210`. Label on top with a big value. Cells that take a whole row. Sub-headings. Cells that open on tap, for example one per character.
- **Picture or GIF.** Behind the text, as solid or as see-through as you like; inside the block (left, right, on top); and two stickers pinned over the corners.
- **Effect.** Rain, snow, glow, shimmer.
- **Copy and share.** Copy a look from one tag to another, save a look to a file with its pictures inside, load a look from a file.
- **Danger zone.** The size of the panel itself, and reset buttons.

## How to make the model write a block

The extension only styles what is inside a tag. Tell the model the exact shape in your preset, one thing per line:

```
End each reply with this block:

<stats>
Stats
STR: number
DEX: number
HP: current/max
</stats>
```

The first line is the title. Lines like `STR: 17` become a label and a value. A line like `Name:` or `# Name` becomes a sub-heading.

## How it works

Sable Looks writes ordinary global regex scripts, named `Sable Looks: <tag> …`. You can see them in the Regex extension. One script draws the block in the chat; others turn lines into cells or add bars; one more removes the block from the prompt when you choose "last N replies" or "never". The text of your messages is never changed.

Pictures and font files you choose are stored in your SillyTavern user files. Nothing is sent anywhere else.

Everything is HTML and CSS; there is no JavaScript inside the messages.

## Limits

- Markdown inside a styled block is not rendered: `*word*` stays as typed.
- While a reply is being written, a block shows as plain text until its closing tag arrives.
- A block that opens on tap closes again when the message is redrawn.
- "Last N replies" assumes that you and the model take turns.
- Lines further than 3000 characters from the opening tag stay plain text.
- If another regex already handles the same tag, the two will fight. The panel warns you and names it.
- Glass blur does nothing where SillyTavern has blur switched off, which is the default on phones.
- Which of the built-in fonts exist depends on the device. Your own font file works everywhere.
- Before you remove the extension, press **Remove all tags and their regexes** in the Danger zone. Otherwise its regex scripts stay in the Regex list.
- Group chats are not tested.

## Development

```
npm test
```

The tests need only Node. They check the generated regexes and time them on long messages.

<a id="ru"></a>

# Sable Looks — по-русски

Редактор внешнего вида блоков с тегами в ответах SillyTavern. Без кода.

Многие пресеты просят модель писать части ответа в тегах: `<plan>`, `<info>`, `<stats>` и так далее. Чтобы такой блок выглядел красиво, обычно руками пишут регекс с HTML и CSS. Sable Looks делает это за тебя: вписываешь название тега, двигаешь ползунки, смотришь предпросмотр, нажимаешь одну кнопку.

Меню на русском и английском. Проверено на SillyTavern 1.19.

![Панель настроек](docs/panel-ru.png)

## Установка

1. В SillyTavern открой **Extensions → Install extension**, вставь адрес этого репозитория и установи.
2. Перезагрузи SillyTavern.
3. Открой **Extensions → Sable Looks**. Язык меню выбирается внизу панели.

## Быстрый старт

1. Открой чат, где модель уже пишет нужный тег.
2. Впиши название тега без скобок, например `plan`, и нажми **+ Добавить тег**. Предпросмотр возьмёт блок из последнего ответа.
3. Настрой вид. В чате пока ничего не меняется.
4. Нажми **Сохранить и применить**.

Тегов можно добавить сколько угодно, у каждого свой вид.

## Что настраивается

- **Поведение.** Тег можно выключить, не удаляя: вид сохраняется, а его регексы убираются, пока не включишь снова. Открытый блок, карточка по нажатию, блок под кнопкой или скрытый. Карточка может показывать сверху первые строки блока или твой текст, а всё остальное прятать до нажатия. Что видит модель: всегда, только в последних N ответах или никогда.
- **Блок и текст.** Цвет, градиент, скругление, рамка, тень, размытие, размер. Шрифты: список встроенных, любой шрифт, который уже есть в таверне или теме (по названию), или свой файл шрифта.
- **Заголовок.** Первая строка как заголовок: слева или по центру, заглавными, капителью, с линиями по бокам, с украшением.
- **Строки.** Каждая строка как ячейка, от 1 до 4 в ряду или по ширине текста. `Название: значение` делится на название и значение. Блок в одну строку можно делить по `|`. Полоски для значений вроде `45%` и `199/210`. Название сверху и крупное значение. Ячейки на всю ширину. Подзаголовки. Ячейки, которые открываются по нажатию, например по одной на персонажа.
- **Картинка или GIF.** Под текстом, плотная или полупрозрачная; внутри блока (слева, справа, сверху); и две наклейки поверх углов.
- **Эффект.** Дождь, снег, свечение, блик.
- **Скопировать и поделиться.** Скопировать вид с одного тега на другой, сохранить вид в файл вместе с картинками, загрузить вид из файла.
- **Опасная зона.** Размер самой панели и кнопки сброса.

## Как попросить модель писать блок

Расширение оформляет только то, что внутри тега. Опиши модели точную форму в пресете, по одному пункту в строке:

```
End each reply with this block:

<stats>
Stats
STR: number
DEX: number
HP: current/max
</stats>
```

Первая строка становится заголовком. Строки вида `STR: 17` делятся на название и значение. Строка вида `Name:` или `# Name` становится подзаголовком.

## Как это устроено

Sable Looks пишет обычные глобальные регексы с именами `Sable Looks: <tag> …`. Их видно в расширении Regex. Один рисует блок в чате, остальные превращают строки в ячейки и добавляют полоски, ещё один убирает блок из запроса, если выбрано «последние N ответов» или «никогда». Текст сообщений не меняется.

Выбранные картинки и файлы шрифтов хранятся в пользовательских файлах твоей SillyTavern. Больше никуда ничего не отправляется.

Всё сделано на HTML и CSS, JavaScript внутри сообщений нет.

## Ограничения

- Markdown внутри оформленного блока не работает: `*слово*` останется как есть.
- Пока ответ пишется, блок виден обычным текстом, до закрывающего тега.
- Блок, открытый по нажатию, закрывается снова, когда сообщение перерисовывается.
- «Последние N ответов» рассчитано на то, что ты и модель пишете по очереди.
- Строки дальше 3000 символов от открывающего тега остаются обычным текстом.
- Если тот же тег уже обрабатывает чужой регекс, они будут конфликтовать. Панель предупредит и назовёт его.
- Размытие не работает там, где в SillyTavern выключен blur, а на телефонах он выключен по умолчанию.
- Какие из встроенных шрифтов есть, зависит от устройства. Свой файл шрифта работает везде.
- Перед удалением расширения нажми **Удалить все теги и их регексы** в опасной зоне. Иначе его регексы останутся в списке Regex.
- Групповые чаты не проверялись.
