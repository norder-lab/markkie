# RustのStringと&strの違い

初回更新日: 2026/09/07(月)  
最終更新日: 2026/09/07(月)  

`#Rust` `#String` `#str` `#文字列`  
`#rust` `#string` `#str` `#string-slice`  

## 1. はじめに

Rustを勉強していて, `String` と `&str` について理解が難しかったため, ここに備忘録として, 書いておきます.  
また, **Rust完全に理解した** 訳でもないため, 最低限の理解となります. ご了承下さい.  

## 2. 前提条件

### 2.1. 開発環境

**言語:** Rust  
**対象:** Rustの文字列型  
**対象バージョン:** 特定のRustバージョンには依存しません.  

## 3. 簡単に説明すると(忙しい人向け)

Rustでは, 文字列を扱うために主に `String` と `&str` を使用します.  
どちらも文字列を扱うための型ですが, 大きな違いは **文字列データを所有しているかどうか** です.  

`String` は文字列データを所有する型です. 一方, `&str` は文字列データを所有せず, 既に存在している文字列を借りて参照する **文字列スライス** です.  

```rust
let value: String = String::from("helloworld");
let value: &str = "helloworld";
```

`String` は必要に応じて文字列を保持できますが, `&str` は文字列そのものを所有していません.  

## 4. `String` とは

`String` は, 文字列データを所有する型です.  

```rust
let value: String = String::from("helloworld");
```

この場合, `value` が文字列データを所有しています.  
`String` はヒープ領域に文字列データを保持しており, 実行時に文字列の内容を変更したり, 長さを変更したりできます.  

例えば, 次のように文字列を追加できます.  

```rust
let mut value = String::from("hello");

value.push_str(" world");

println!("{value}");
```

**実行結果:**  

```text
hello world
```

### 4.1. `String` の所有権

`String` は文字列データを所有しているため, 変数から別の変数へそのまま渡すと所有権が移動します.  

```rust
let value = String::from("hello");
let other = value;

println!("{value}");
```

この場合, `value` の所有権が `other` に移動しているため, 最後の `println!` では `value` を使用できません.  

## 5. `&str` とは

`&str` は **文字列スライス** を表す型です.  
`&str` 自体は文字列データを所有しておらず, 既に存在している文字列の一部または全体を借用して参照します.  

```rust
let value: &str = "helloworld";
```

ここで重要なのは, `"helloworld"` の型が `&str` として扱えることです.  

文字列リテラルはプログラム中に最初から存在する文字列であるため, `String` を作成して所有する必要がありません.  

### 5.1. `&str` は `String` 専用の参照ではありません

`&str` を単純に「`String` の参照」と考えると, 少し誤解が生じます.  

```rust
let value = String::from("HelloWorld");

let text: &str = &value;
```

この場合は, `String` から `&str` を借用しています.  

しかし, 次のコードも成立します.  

```rust
let text: &str = "helloworld";
```

そのため, `&str` は「`String` への参照」ではなく, **文字列データを借用して参照する文字列スライス** と考えるほうが正確です.  

## 6. `String` と `&str` の使い分け

基本的には, 次のように考えると分かりやすいです.  

| 型 | 所有 | 主な用途 |
|:---|:---|:---|
| `String` | する | 文字列を保持する |
| `&str` | しない | 文字列を借用して参照する |

例えば, 構造体が文字列を保持する場合は `String` を使用することが多いです.  

```rust
struct User {
    name: String,
}
```

これは, `User` が `name` の文字列を所有する設計です.  

一方, 関数が文字列を読むだけなら `&str` を使用することが多いです.  

```rust
fn print_name(name: &str) {
    println!("{name}");
}
```

この関数は文字列を所有する必要がないため, `&str` を受け取ります.  

## 7. `String` から `&str` を渡す

`String` を所有している場合, 関数へ渡す際に `&` を付けることで文字列を借用できます.  

```rust
fn print_name(name: &str) {
    println!("{name}");
}

fn main() {
    let name = String::from("norder");

    print_name(&name);

    println!("{name}");
}
```

`print_name(&name)` では, `name` の所有権そのものを渡していません.  
`name` が所有している文字列を一時的に借用して, `print_name` に渡しています.  
そのため, 関数の呼び出しが終わった後も `name` を使用できます.  

## 8. 文字列リテラルと `&str`

文字列リテラル **"HelloWorld"** は, `&'static str` として扱われます.  

そのため, 次のコードが成立します.  

```rust
let value: &str = "helloworld";
```

`'static` は, その文字列がプログラムの実行中ずっと有効であることを表します.  
そのため, 文字列リテラルは所有権を持つ `String` に変換しなくても, `&str` として安全に利用できます.  

## 9. `String` と `&str` の変換

### 9.1. `&str` から `String`

`&str` から `String` を作る場合は, `to_string()` や `String::from()` を使用できます.  

```rust
let text: &str = "hello";

let string_a = text.to_string();
let string_b = String::from(text);
```

### 9.2. `String` から `&str`

`String` から `&str` を借用する場合は, `&` を使用できます.  

```rust
let text = String::from("hello");

let slice: &str = &text;
```

この場合, `slice` は `text` が所有している文字列を借用しています.  

## 10. 補足

本記事には, AIを利用し生成している箇所がございます.  
また, 内容の正確さに関しては, 自己責任でお願いいたします.  
