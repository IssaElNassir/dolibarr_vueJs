let nombres = [1, 2, 3, 4, 5];
let somme = 0;
for (let i = 0; i < nombres.length; i++) {
  somme += nombres[i];
}
console.log(somme); // 15


somme = 0;
for (let n of nombres) {
  somme += n;
}
console.log(somme); // 15

somme = 0;
nombres.forEach(n => {
  somme += n;
});
console.log(somme); // 15

 somme = nombres.reduce((acc, n) => acc + n, 0);
console.log(somme); // 15

somme = 0;
let i = 0;
while (i < nombres.length) {
  somme += nombres[i];
  i++;
}
console.log(somme); // 15


somme = 0;
nombres.map(n => somme += n);
console.log(somme); // 15
