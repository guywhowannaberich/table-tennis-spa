// C# Лаб 6-ын жишээ бүрийг ажиллуулж, код + үр дүн + тайлбарыг js/data/csharp-lab6.json болгон хадгална.
// Ажиллуулах: cd csharp && dotnet build && cd .. && node tools/build-csharp-data.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..', 'csharp');
const outFile = path.join(__dirname, '..', 'js', 'data', 'csharp-lab6.json');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const sections = [
  {
    id: 'delegate', title: '1. Функц заагч (Delegate)',
    theory: `<p><b>Delegate</b> нь функцийн хаягийг хадгалдаг, төрөл нь шалгагддаг (type-safe) <i>функц заагч</i> юм.
      C/C++-ийн функц заагчаас ялгаатай нь delegate нь сигнатур (буцаах төрөл, параметрийн төрлүүд)-ыг хөрвүүлэлтийн үед шалгадаг.
      Delegate-ийг <code>delegate int Operation(int a, int b);</code> гэж зарлаад, ижил сигнатуртай дурын функцийг оноож болно.
      Delegate нь <code>System.MulticastDelegate</code> классаас удамшдаг тул нэг delegate-д олон функц бүртгэж (<code>+=</code>, <code>-=</code>) болно.
      .NET-д бэлэн <code>Func&lt;...&gt;</code>, <code>Action&lt;...&gt;</code>, <code>Predicate&lt;T&gt;</code> гэсэн generic delegate-ууд байдаг.
      <b>Event</b> нь delegate дээр суурилсан бөгөөд гаднаас зөвхөн захиалах/цуцлах боломж олгож, дуудах эрхийг класс дотор үлдээдэг.</p>`,
    examples: [
      ['Ex01_SimpleDelegate', 'Энгийн delegate', `<code>Operation</code> delegate төрлийг зарлаж, <code>Add</code>, <code>Multiply</code> функцийг ээлжлэн оноов.
        <code>op(6,3)</code> гэж дуудахад тухайн үед заагдсан функц ажиллана. <code>op.Invoke()</code> нь шууд дуудлагатай адил,
        <code>op.Method.Name</code> нь заагдсан функцийн нэрийг буцаана.`],
      ['Ex02_Callback', 'Delegate-ийг параметрээр дамжуулах (callback)', `<code>Map</code> функц нь массив болон <code>Transformer</code> delegate авч,
        элемент бүрт дамжуулсан функцийг хэрэглэнэ. Ингэснээр нэг <code>Map</code> функц ямар ч хувиргалт хийх боломжтой болсон — энэ нь callback буюу
        «функцийг өгөгдөл шиг дамжуулах» зарчим.`],
      ['Ex03_Multicast', 'Multicast delegate', `<code>+=</code> оператороор <code>Notify</code> delegate-д гурван функц бүртгэж, нэг дуудлагаар бүгдийг нь
        бүртгэсэн дарааллаар ажиллуулав. <code>-=</code> нь функцийг жагсаалтаас хасна. <code>GetInvocationList()</code> нь бүртгэлтэй функцуудын жагсаалтыг өгнө.`],
      ['Ex04_Lambda', 'Anonymous method, lambda, Func/Action/Predicate', `<code>delegate(...) { }</code> бичиглэлээр нэргүй функц, <code>(a, b) =&gt; ...</code>
        бичиглэлээр lambda илэрхийлэл үүсгэв. <code>Func</code> утга буцаадаг, <code>Action</code> утга буцаахгүй, <code>Predicate</code> <code>bool</code> буцаадаг.
        Lambda нь гадаад <code>counter</code> хувьсагчийг барьж аваад (closure) өөрчилж чадаж байгааг харуулав. <code>FindAll</code> нь Predicate хүлээн авдаг.`],
      ['Ex05_Event', 'Event', `<code>Thermometer</code> класс <code>TooHot</code> event-тэй. Гаднаас хоёр lambda захиалсан бөгөөд температур 30-аас дээш болоход
        <code>TooHot?.Invoke(t)</code> бүх захиалагчийг дуудна. <code>?.</code> нь захиалагч байхгүй үед <code>NullReferenceException</code>-ээс сэргийлнэ.`],
    ],
  },
  {
    id: 'exception', title: '2. Программын алдаа (Exception)',
    theory: `<p>Программын алдаа гурван төрөл байна: <b>синтаксийн</b> (хөрвүүлэгч илрүүлнэ), <b>логикийн</b> (програм ажиллах боловч буруу үр дүн гаргана),
      <b>ажиллах үеийн</b> (runtime) алдаа. C# нь ажиллах үеийн алдааг <b>exception</b> объектоор илэрхийлдэг — бүгд <code>System.Exception</code>-ээс удамшина.
      <code>try</code> блок дотор алдаа гарч болзошгүй кодыг бичиж, <code>catch</code> блокоор барьж авна. Олон <code>catch</code> байвал тусгай төрлөөс ерөнхий рүү
      дараалуулна. <code>finally</code> блок алдаа гарсан эсэхээс үл хамааран үргэлж ажилладаг тул нөөц чөлөөлөхөд хэрэглэнэ.
      <code>throw</code> түлхүүр үгээр exception шидэж, <code>Exception</code>-ээс удамшуулж өөрийн exception класс үүсгэж болно.
      <code>checked</code> нь бүхэл тооны хэтрэлтийг илрүүлж <code>OverflowException</code> шиднэ, <code>when</code> нь exception filter.</p>`,
    examples: [
      ['Ex06_TryCatch', 'try-catch', `<code>int.Parse</code> болон хуваах үйлдлийг <code>try</code> дотор хийв. "0"-д хуваахад <code>DivideByZeroException</code>,
        "abc"-г тоо болгоход <code>FormatException</code> гарсан ч <code>catch</code> барьж аваад програм зогсолгүй үргэлжилсэн.
        <code>ex.GetType().Name</code> алдааны төрлийг, <code>ex.Message</code> тайлбарыг өгнө.`],
      ['Ex07_MultiCatchFinally', 'Олон catch ба finally', `Алдааны төрөл бүрт тусдаа <code>catch</code> бичсэн: массивын хязгаараас гарвал
        <code>IndexOutOfRangeException</code>, null массив бол <code>NullReferenceException</code>. Ерөнхий <code>catch (Exception)</code> хамгийн сүүлд байна.
        Үр дүнгээс <code>finally</code> блок гурван тохиолдолд бүгдэд нь ажилласныг харж болно.`],
      ['Ex08_CustomException', 'throw ба өөрийн Exception', `<code>InsufficientFundsException</code> классыг <code>Exception</code>-ээс удамшуулж,
        нэмэлт <code>Shortage</code> property-тэй болгов. <code>Withdraw</code> функц буруу дүнд <code>ArgumentOutOfRangeException</code>,
        үлдэгдэл хүрэлцэхгүй үед өөрийн exception-ийг <code>throw</code> хийнэ. Дуудагч тал төрөл бүрийг тусад нь барьж авав.`],
      ['Ex09_CheckedFilter', 'checked ба exception filter', `<code>unchecked</code> үед <code>int.MaxValue + 1</code> нь сөрөг тоо болж «эргэж» байхад
        <code>checked</code> үед <code>OverflowException</code> шидэгдэв. <code>catch ... when (e.Code == 404)</code> нь зөвхөн нөхцөл үнэн үед барьдаг;
        500 кодтой алдааг дотоод catch алгасаж, гадна талын catch барьсан.`],
    ],
  },
  {
    id: 'indexer', title: '3. Индекс (Indexer)',
    theory: `<p><b>Индексатор</b> нь объектод массив шиг <code>obj[i]</code> бичиглэлээр хандах боломж олгодог тусгай гишүүн юм.
      <code>public T this[int index] { get { } set { } }</code> хэлбэрээр зарлана. Property-тэй адил <code>get</code>/<code>set</code> хандагчтай, харин нэр нь
      үргэлж <code>this</code> байна. Индексийн төрөл нь заавал <code>int</code> байх албагүй — <code>string</code> ба бусад төрөл, мөн олон хэмжээст
      (<code>this[int r, int c]</code>) байж болно, overload хийж болно. Индексатор нь доторх өгөгдлийг нууж (encapsulation), хандалтын үед шалгалт хийх боломж олгодог.</p>`,
    examples: [
      ['Ex10_Indexer', 'Энгийн индексатор', `<code>WeekTemperatures</code> класс доторх хувийн <code>temps</code> массивт <code>w[i]</code> бичиглэлээр хандана.
        <code>get</code>/<code>set</code> хоёулаа индексийн хязгаарыг шалгаж, буруу үед <code>IndexOutOfRangeException</code> шиднэ — <code>w[9]</code> гэхэд алдааг барьсан.`],
      ['Ex11_Indexer2', 'string ба 2 хэмжээст индексатор', `<code>Gradebook</code> нь <code>string</code> индекстэй — оюутны нэрээр оноо авна, байхгүй нэрд -1 буцаана.
        <code>Matrix</code> нь <code>this[int r, int c]</code> хоёр хэмжээст индексатортой бөгөөд <code>m[i, j]</code> бичиглэлээр үржвэрийн хүснэгт бөглөж хэвлэв.`],
    ],
  },
  {
    id: 'param', title: '4. Parameter тохируулах',
    theory: `<p>C#-д параметрийг дараах байдлаар дамжуулна:
      <b>утгаар</b> (анхдагч) — хувьсагчийн хуулбар дамжих тул функц доторх өөрчлөлт гадна нөлөөлөхгүй;
      <b><code>ref</code></b> — хувьсагчийн хаяг дамжина, эх утга өөрчлөгдөнө, дуудахаас өмнө утга оноосон байх ёстой;
      <b><code>out</code></b> — функц заавал утга оноож буцаана, олон утга буцаахад тохиромжтой (жишээ нь <code>TryParse</code>);
      <b><code>in</code></b> — reference-ээр дамжих боловч зөвхөн уншина.
      <b><code>params</code></b> нь хувьсах тооны аргументыг массив болгон хүлээн авна (зөвхөн сүүлийн параметр).
      <b>Optional</b> параметр нь анхдагч утгатай тул орхиж болно; <b>named</b> аргументаар <code>name: value</code> хэлбэрээр дарааллаас үл хамааран дамжуулна.</p>`,
    examples: [
      ['Ex12_RefOut', 'Утга, ref, out, in параметр', `<code>ByValue</code> дотор <code>x</code>-г өөрчилсөн ч <code>n</code> 5 хэвээр, <code>ByRef</code> дараа 50 болов.
        <code>Swap</code> нь <code>ref</code> ашиглан хоёр хувьсагчийг солив. <code>MinMax</code> нь <code>out</code>-аар хоёр утга буцаав.
        <code>int.TryParse</code> нь <code>out</code>-ын бэлэн жишээ, <code>out _</code> нь утгыг хаях (discard). <code>in</code> параметр зөвхөн уншигдана.`],
      ['Ex13_Params', 'params параметр', `<code>Sum(params int[] numbers)</code> нь 0, 1, 5 ширхэг аргумент эсвэл бэлэн массив хүлээн авч чадаж байна.
        <code>params object[]</code> нь өөр өөр төрлийн утгуудыг нэг дор авав.`],
      ['Ex14_OptionalNamed', 'Optional ба named параметр', `<code>Order</code> функцийн <code>quantity</code>, <code>delivery</code>, <code>note</code> нь анхдагч утгатай.
        Зөвхөн <code>product</code> дамжуулахад бусад нь анхдагч утгаа авав. <code>delivery: true</code> гэж нэрлэн дамжуулснаар <code>quantity</code>-г алгасаж,
        сүүлийн дуудлагад аргументуудын дарааллыг сольсон ч зөв ажиллав.`],
    ],
  },
];

const icons = { delegate: 'fa-arrow-right-arrow-left', exception: 'fa-bug', indexer: 'fa-list-ol', param: 'fa-sliders' };
const short = { delegate: 'Функц заагч', exception: 'Программын алдаа', indexer: 'Индекс', param: 'Parameter' };

const run = n => execFileSync('dotnet', ['run', '--no-build', '--', String(n)], { cwd: root, encoding: 'utf8' });

let num = 0;
const data = {
  generatedAt: new Date().toISOString(),
  sdk: execFileSync('dotnet', ['--version'], { encoding: 'utf8' }).trim(),
  topics: sections.map(s => ({
    id: s.id,
    title: s.title,
    short: short[s.id],
    icon: icons[s.id],
    theory: s.theory.replace(/\s+/g, ' ').trim(),
    examples: s.examples.map(([file, title, explain]) => {
      num++;
      return {
        no: num,
        file: `csharp/Examples/${file}.cs`,
        title,
        explain: explain.replace(/\s+/g, ' ').trim(),
        code: fs.readFileSync(path.join(root, 'Examples', file + '.cs'), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'),
        output: run(num).replace(/\r\n/g, '\n').replace(/\s+$/, ''),
      };
    }),
  })),
};
fs.writeFileSync(outFile, JSON.stringify(data, null, 2));
console.log(`${outFile} үүслээ, жишээ: ${num}`);
