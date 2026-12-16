// Publisher catalogue entries only; not licensed reading or downloadable files.
export const publishedBooks=[
 {id:'rich-dad',title:'Rich Dad Poor Dad',authors:['Robert T. Kiyosaki'],category:'Money',featured:true,imprint:'Plata Publishing',isbn:'9781612681139',coverId:14675319,source:'https://www.penguin.co.in/book/rich-dad-poor-dad/',summary:'A personal finance book that contrasts two approaches to earning, spending and building assets.'},
 {id:'atomic-habits',title:'Atomic Habits',authors:['James Clear'],category:'Self-help',featured:true,imprint:'Avery',isbn:'9780735211292',coverId:12886417,source:'https://www.penguinrandomhouse.com/books/543993/atomic-habits-by-james-clear/',summary:'Practical ways to make small habits easier to start and easier to repeat.'},
 {id:'psychology-of-money',title:'The Psychology of Money',authors:['Morgan Housel'],category:'Money',featured:true,imprint:'Harriman House',isbn:'9780857197689',coverId:15256769,source:'https://www.harriman-house.com/authors/morgan-housel/the-psychology-of-money/9780857197689',summary:'Short essays on how behavior, experience and uncertainty shape financial decisions.'},
 {id:'deep-work',title:'Deep Work',authors:['Cal Newport'],category:'Self-help',featured:false,imprint:'Grand Central Publishing',isbn:'9781455586691',coverId:14859612,source:'https://www.hachettebookgroup.com/titles/cal-newport/deep-work/9781455586691/',summary:'A guide to making time for focused work in a world full of distractions.'},
 {id:'the-archer',title:'The Archer',authors:['Paulo Coelho'],category:'Fiction',featured:false,imprint:'Penguin Random House India catalogue',isbn:'9780670095209',coverId:10514283,coverIsbn:'9780593318270',source:'https://www.penguin.co.in/book/the-archer/',summary:'An illustrated fable in which an archer passes on lessons about practice, patience and courage.'},
 {id:'i-am-malala',title:'I Am Malala',authors:['Malala Yousafzai','Christina Lamb'],category:'Memoir',featured:false,imprint:'Little, Brown and Company',isbn:'9780316322409',coverId:9770868,source:'https://www.hachettebookgroup.com/titles/malala-yousafzai/i-am-malala/9780316322409/',summary:'Malala recounts growing up in Pakistan and campaigning for girls’ right to education.'}
];
// Open Library Covers API direct embeds; retain each publisher listing and ISBN.
export function publishedCover(book){
 const isbn=book.coverIsbn||book.isbn;
 if(!/^\d{13}$/.test(isbn)||!Number.isSafeInteger(book.coverId)||book.coverId<=0)return null;
 return {image:'https://covers.openlibrary.org/b/id/'+book.coverId+'-M.jpg?default=false',
         credit:'https://openlibrary.org/isbn/'+isbn, alternateEdition:isbn!==book.isbn};
}
const clean=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function findPublishedBooks({query='',category='All',author=''}={}){
 return publishedBooks.filter(book=>{
  if(category==='Featured'&&!book.featured)return false;
  if(category!=='All'&&category!=='Featured'&&category!==book.category)return false;
  if(author&&!book.authors.includes(author))return false;
  const text=clean([book.title,book.category,book.isbn,...book.authors].join(' '));
  return clean(query).split(' ').filter(Boolean).every(term=>text.includes(term));
 });
}
