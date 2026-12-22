// Menu languages. English is the text in the code itself; other languages are looked up by the English line.

export const LANGUAGES = ['auto', 'ru', 'en'];

const RU = {
    // top of the panel
    'tag name from your preset, e.g. plan': 'название тега из пресета, например plan',
    '+ Add tag': '+ Добавить тег',
    'No tags yet. Type the name of a tag from your preset above, for example plan.': 'Тегов пока нет. Впиши выше название тега из своего пресета, например plan.',
    'First line of the block': 'Первая строка блока',
    'Second line': 'Вторая строка',
    'The lamp hums. Somewhere below, a door closes.': 'Гудит лампа. Где-то внизу закрывается дверь.',
    'A clock ticks on the shelf, slow and even.': 'На полке тикают часы, медленно и ровно.',
    '<{name}> is hidden in chat': 'Блок <{name}> скрыт в чате',
    'The model always sees <{name}>': 'Модель всегда видит <{name}>',
    'The model sees <{name}> only in the last {n} replies': 'Модель видит <{name}> только в последних ответах: {n}',
    'The model never sees <{name}>': 'Модель никогда не видит <{name}>',
    '<{name}> is switched off: its look is kept, the chat and the model get the tag as it is': 'Тег <{name}> выключен: вид сохранён, чат и модель получают тег как есть',
    'Another regex already handles <{name}>: {list}. Turn it off there, or the two will fight.': 'Тег <{name}> уже обрабатывает другой регекс: {list}. Выключи его там, иначе два регекса будут спорить.',
    'Save & apply to chat': 'Сохранить и применить',
    'Saved': 'Сохранено',
    'Saved. A reply is being written: the chat will show the new look when it ends.': 'Сохранено. Сейчас пишется ответ: чат покажет новый вид, когда он закончится.',
    'Delete this tag': 'Удалить этот тег',
    'Tap again to delete': 'Нажми ещё раз, чтобы удалить',
    'Menu language': 'Язык меню',
    'Same as the tavern': 'Как в таверне',

    // groups
    'What the model wrote (sample)': 'Что написала модель (пример)',
    'Behaviour': 'Поведение',
    'Box': 'Блок',
    'Text': 'Текст',
    'Title': 'Заголовок',
    'Lines': 'Строки',
    'Picture or GIF': 'Картинка или GIF',
    'Effect': 'Эффект',
    'Copy and share': 'Скопировать и поделиться',
    'Under the hood': 'Под капотом',
    'Danger zone': 'Опасная зона',

    // sample
    'First line = title, the rest = body. Only for this preview: in chat the real reply is used.': 'Первая строка — заголовок, дальше содержимое. Это только для предпросмотра: в чате берётся настоящий ответ.',
    'Take from the last reply': 'Взять из последнего ответа',
    'No <{name}> in the open chat yet': 'В открытом чате пока нет <{name}>',

    // behaviour
    'This tag is on': 'Тег включён',
    'In chat': 'В чате',
    'Open box': 'Открытый блок',
    'Card, opens on tap': 'Карточка, открывается по нажатию',
    'Folded under a button': 'Свёрнут под кнопку',
    'Hidden': 'Скрыт',
    'Button text': 'Текст кнопки',
    'On top of a card': 'Сверху у карточки',
    'A picture or a ready block inside: leave it as it is': 'Внутри картинка или готовый блок: не трогать',
    'For a tag that holds a picture or its own HTML, not lines of text. Nothing inside is cut or restyled; a card shows the button text on top and opens on tap.': 'Для тега, в котором лежит картинка или свой HTML, а не строки текста. Внутри ничего не режется и не перекрашивается; карточка показывает сверху текст кнопки и открывается по нажатию.',
    'First lines of the block': 'Первые строки блока',
    'The button text': 'Текст кнопки',
    'With "The button text" a card shows only that text, in the look of the block; a tap opens everything else. "Folded under a button" is a plain small button.': 'С вариантом «Текст кнопки» карточка показывает только этот текст, в оформлении блока, а всё остальное открывается по нажатию. «Свёрнут под кнопку» — это простая маленькая кнопка.',
    'Model sees': 'Модель видит',
    'Always': 'Всегда',
    'Last N replies': 'Последние N ответов',
    'Never': 'Никогда',
    'N replies': 'N ответов',

    // box
    'Colour': 'Цвет',
    'Gradient': 'Градиент',
    'Second colour': 'Второй цвет',
    'Angle': 'Угол',
    'Opacity': 'Плотность',
    'Corners': 'Скругление',
    'Frame width': 'Толщина рамки',
    'Frame colour': 'Цвет рамки',
    'Shadow': 'Тень',
    'Glass blur': 'Размытие стекла',
    'Blur is switched off in this tavern (User Settings, "No Blur Effect"), so glass blur does nothing here.': 'Размытие выключено в этой таверне (User Settings, «No Blur Effect»), поэтому здесь оно не работает.',
    'The blur is hidden behind the solid picture. Lower "How solid the picture is" in the picture group to see it.': 'Размытие спрятано за плотной картинкой. Убавь «Плотность картинки» в группе «Картинка или GIF», и оно появится.',
    'The blur is hidden behind the solid colour. Lower "Opacity" to see it.': 'Размытие спрятано за плотным цветом. Убавь «Плотность», и оно появится.',
    'Padding': 'Отступ внутри',

    // text and title
    'Font': 'Шрифт',
    'Same as the chat': 'Как в чате',
    'Book serif': 'Книжный',
    'Typewriter': 'Печатная машинка',
    'Narrow': 'Узкий',
    'Casual': 'Небрежный',
    'Poster': 'Плакатный',
    'Decorative': 'Декоративный',
    'Or a font by its name': 'Или шрифт по названию',
    'a font your tavern or theme already has': 'шрифт, который уже есть в таверне или теме',
    'Or your own font file': 'Или свой файл шрифта',
    'A font file is set.': 'Файл шрифта выбран.',
    'A font file from your device: ttf, otf, woff or woff2.': 'Файл шрифта с устройства: ttf, otf, woff или woff2.',
    'Which of the listed fonts exist depends on the phone or computer. Your own file works everywhere your tavern is opened.': 'Какие шрифты из списка есть, зависит от телефона или компьютера. Свой файл работает везде, где открыта таверна.',
    'Serif': 'С засечками',
    'Sans': 'Без засечек',
    'Mono': 'Моноширинный',
    'Handwritten': 'Рукописный',
    'Size': 'Размер',
    'First line is a title': 'Первая строка — заголовок',
    'In capitals': 'Заглавными',
    'Small caps': 'Капитель',
    'Thin lines at the sides': 'Тонкие линии по бокам',
    'Place': 'Положение',
    'Left': 'Слева',
    'Centre': 'По центру',
    'Ornament': 'Украшение',
    'None': 'Нет',

    // lines
    'Each line is a cell': 'Каждая строка — ячейка',
    'Boxes around cells': 'Рамки у ячеек',
    'Cell width': 'Ширина ячеек',
    'Equal columns': 'Равные колонки',
    'Fit the text': 'По тексту',
    'Cells in a row': 'Ячеек в ряду',
    'Split "Label: value"': 'Делить «Название: значение»',
    'Also split by |': 'Делить ещё и по |',
    'Sub-headings': 'Подзаголовки',
    'Cells open on tap': 'Ячейки открываются по нажатию',
    '"Cells open on tap" shows only the label, for example a name; a tap opens the rest. It needs "Split Label: value".': '«Ячейки открываются по нажатию»: видно только название, например имя, а остальное открывается по нажатию. Нужно включить «Делить Название: значение».',
    'Write one thing per line, like "STR: 17". The part before the colon goes left, the rest goes right. The title line stays a title. A sub-heading is a line like "Attributes:" or "# Attributes".':
        'Пиши по одному пункту в строке, например «СИЛ: 17». То, что до двоеточия, встаёт слева, остальное справа. Строка заголовка остаётся заголовком. Подзаголовок — это строка вида «Характеристики:» или «# Характеристики».',
    'Inside a cell': 'Внутри ячейки',
    'Label left, value right': 'Название слева, значение справа',
    'Label on top, big value': 'Название сверху, крупное значение',
    'Big value size': 'Размер крупного значения',
    'Bars for 45% and 199/210': 'Полоски для 45% и 199/210',
    'Bar colour': 'Цвет полоски',
    'Cells that take a whole row': 'Ячейки на всю ширину',
    'their labels, e.g. Location, Outfit': 'их названия, например: Локация, Одежда',
    'Bars, big values and whole-row cells need "Each line is a cell".': 'Полоски, крупные значения и ячейки на всю ширину работают, когда включено «Каждая строка — ячейка».',

    // pictures
    'Inside the block': 'Внутри блока',
    'Where': 'Где',
    'Right': 'Справа',
    'On top': 'Сверху',
    'Shape': 'Форма',
    'Square': 'Квадрат',
    'Rounded': 'Скруглённая',
    'Zoom in': 'Приблизить',
    'Crop': 'Обрезка',
    'Back to the middle': 'Вернуть в середину',
    'Drag the picture with a finger until the right part shows. Pinch with two fingers or use the slider to zoom.': 'Двигайте картинку пальцем, пока не покажется нужная часть. Приближать можно двумя пальцами или ползунком.',
    'Circle': 'Круг',
    'Behind the text': 'Под текстом',
    'Placement': 'Как класть',
    'Fill': 'Заполнить',
    'Whole': 'Целиком',
    'Tile': 'Плиткой',
    'Darken it': 'Затемнение',
    'How solid the picture is': 'Плотность картинки',
    'Texture on top': 'Текстура поверх',
    'Dots': 'Точки',
    'Grid': 'Сетка',
    'Stripes': 'Полосы',
    'Corner sticker 1': 'Наклейка на угол 1',
    'Corner sticker 2': 'Наклейка на угол 2',
    'Corner': 'Угол',
    'Top left': 'Сверху слева',
    'Top right': 'Сверху справа',
    'Bottom left': 'Снизу слева',
    'Bottom right': 'Снизу справа',
    'Choose a file': 'Выбрать файл',
    'Choose another file': 'Выбрать другой файл',
    'Remove': 'Убрать',
    'A picture is set.': 'Картинка выбрана.',
    'An icon, a portrait or a GIF shown next to the text.': 'Значок, портрет или GIF рядом с текстом.',
    'A photo, a drawing or an animated GIF behind the text.': 'Фото, рисунок или анимированный GIF под текстом.',
    'A picture pinned over a corner of the box, like a flower or a ribbon. One with a see-through background looks best.': 'Картинка поверх угла блока, например цветок или лента. Лучше всего смотрится с прозрачным фоном.',
    'A second one for another corner.': 'Вторая, на другой угол.',
    'Uploading…': 'Загружаю…',
    'Could not upload this file.': 'Не получилось загрузить этот файл.',

    // effect
    'Rain': 'Дождь',
    'Snow': 'Снег',
    'Glow': 'Свечение',
    'Shimmer': 'Блик',
    'Strength': 'Сила',
    'Speed': 'Скорость',
    'Glow colour': 'Цвет свечения',

    // copy and share
    'Copy the look from another tag': 'Скопировать вид с другого тега',
    'Copy': 'Скопировать',
    'Add a second tag and you can copy a look from one to the other.': 'Добавь второй тег, и вид можно будет копировать с одного на другой.',
    'As a file, to keep it or pass it on': 'Файлом: сохранить себе или передать',
    'Save this look to a file': 'Сохранить вид в файл',
    'Load a look': 'Загрузить вид',
    'The file carries the pictures too. Loading replaces the look of <{name}>.': 'Картинки едут внутри файла. Загрузка заменит вид тега <{name}>.',
    'Loaded. Press "Save & apply to chat" to see it in chat.': 'Загружено. Нажми «Сохранить и применить», чтобы увидеть в чате.',
    'Could not read this file. It has to be a look saved from Sable Looks.': 'Не получилось прочитать файл. Нужен вид, сохранённый из Sable Looks.',
    'Could not save the file.': 'Не получилось сохранить файл.',

    // under the hood and danger zone
    'nothing yet': 'пока ничего',
    'These are ordinary regex scripts. You can see them in the Regex extension after "Save & apply".': 'Это обычные регексы. Их видно в расширении Regex после «Сохранить и применить».',
    'Panel size': 'Размер панели',
    'Makes this whole settings panel smaller or bigger: text, buttons and boxes. It does not touch your blocks in chat.': 'Делает всю эту панель меньше или больше: текст, кнопки и блоки. Твои блоки в чате не трогает.',
    'The buttons below reset at once. It cannot be undone.': 'Кнопки ниже сбрасывают сразу. Вернуть нельзя.',
    "Reset this tag's look": 'Сбросить вид этого тега',
    'Remove all tags and their regexes': 'Удалить все теги и их регексы',
    'Reset all settings': 'Сбросить все настройки',
    'Sure? Press again': 'Точно? Нажми ещё раз',
    'Done': 'Готово',
};

export const DICTIONARIES = { ru: RU };

/** 'ru' or 'en' for the 'auto' choice, from the tavern's language and then the browser's. */
export function resolveLanguage(choice, win = globalThis) {
    if (choice === 'ru' || choice === 'en') return choice;
    let stored = '';
    try { stored = win.localStorage?.getItem('language') ?? ''; } catch { /* storage is off */ }
    return String(stored || win.navigator?.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

/** A translator: takes the English line, returns it in the chosen language with {names} filled in. */
export function makeT(language) {
    const dict = DICTIONARIES[language] || {};
    return (text, vars) => {
        const line = dict[text] ?? text;
        return vars ? line.replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? String(vars[key]) : whole)) : line;
    };
}
