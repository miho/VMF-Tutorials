# Tutorial 19 · Looking up model objects by key

[More in Java](../README.md#more-in-java) · [Previous](../VMF-Tutorial-18b/README.md) · [Next](../VMF-Tutorial-20/README.md)

A [catalog](src/main/vmf/eu/mihosoft/vmf/tutorial19/vmfmodel/Catalog.java) owns its items. Looking up an item by SKU should return the very same object held by the catalog.

```java
@Contains
@Keyed(by = "sku")
Item[] getItems();
```

`catalog.findItemsBySku("G-27")` returns an `Optional<Item>`. The item list is the source of truth. The same declaration can use a model reference as its key. In this example an inspection references its item and owns several readings. `catalog.findInspectionsByItem(gauge)` looks up the inspection by the identity of that item.

The [program](src/main/java/eu/mihosoft/vmf/tutorial19/Main.java) changes the SKU. The old key stops matching and the new one works through the read-only view as well.

```java
gauge.setSku("G-28");
boolean oldKeyGone = catalog.findItemsBySku("G-27").isEmpty();
boolean newKeyFound = catalog.asReadOnly().findItemsBySku("G-28").isPresent();
```

For plain values, declare a [managed map](../VMF-Tutorial-18b/README.md) with `VMap<K,V>`. This example binds a generic table to integer years and stock counts.

```java
@InterfaceOnly
interface Table<K, V> {
    VMap<K, V> getEntries();
}

interface StockByYear extends Table<Integer, Integer> {}
```

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-19`. On Windows, use `.\gradlew.bat run`.

```text
G-28 measured 19.75
```

> **Try it**
>
> Look up `"G-27"` again just after the rename. Compare the empty result with the object returned by `findItemsBySku("G-28")`.
