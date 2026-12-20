# Tutorial 18b · Count spare parts with a managed map

[More in Java](../README.md#more-in-java) · [Previous](../VMF-Tutorial-18/README.md) · [Next](../VMF-Tutorial-19/README.md)

A station in our workshop has four bolts. We receive two more bolts and four nuts. How many different kinds of parts should the stock display show?

```java
interface Station {
    VMap<String, Integer> getParts();
}
```

Import `eu.mihosoft.vcollections.VMap` in the model. The builder accepts an ordinary Java map. Once the station exists, edit its entries through the generated getter.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial18b/vmfmodel/Station.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial18b/Main.java)

```java
Station station = Station.newBuilder().withParts(Map.of("bolt", 4)).build();
var parts = station.getParts();
var display = station.asReadOnly().getParts();

parts.put("bolt", parts.get("bolt") + 2);
parts.put("nut", 4);
System.out.println("Kinds: " + display.size());
System.out.println("Bolts: " + display.get("bolt"));
parts.remove("bolt");
System.out.println("Still listed: " + display.containsKey("bolt"));
```

The first `put` replaces a quantity. The second introduces a new key. The display follows both updates and the removal through its original read-only view.

Here a key leads to a number. [Tutorial 19](../VMF-Tutorial-19/README.md) looks up a whole model object by SKU.

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-18b`. On Windows, use `.\gradlew.bat run`.

```text
Kinds: 2
Bolts: 6
Still listed: false
```

> **Try it**
>
> Replace `parts.remove("bolt")` with `parts.put("bolt", 0)`. A quantity of zero still has a key. What does `containsKey` report?
