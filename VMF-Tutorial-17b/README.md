# Tutorial 17b · Save a Protobuf snapshot

[All topics](../README.md#topics) · [Previous](../VMF-Tutorial-17/README.md) · [Next](../VMF-Tutorial-21/README.md)

An editor wants a copy of the document as it looked before publication. Save it as a byte array, change the live title and reopen the saved version.

[Model definition](src/main/vmf/eu/mihosoft/vmf/tutorial17b/vmfmodel/Document.java) · [Java example](src/main/java/eu/mihosoft/vmf/tutorial17b/Main.java)

```java
Document draft = Document.newBuilder().withId("d1").withTitle("Draft").build();
var types = Document.type().reflect().allTypes();
var codec = new VMFProtobuf(new ModelRegistry(List.of(types)));

byte[] snapshot = codec.write(Document.class, draft);
draft.setTitle("Published");
Document restored = codec.read(Document.class, snapshot);

System.out.println("Now: " + draft.getTitle());
System.out.println("Saved: " + restored.getTitle());
```

`write` takes the declared root type and the current document. `read` builds a new document from the saved bytes. The title change happened after the snapshot.

The [build](build.gradle) selects the `protobuf` target and adds `vmf-protobuf`. The [wire lock](src/main/vmf/eu/mihosoft/vmf/tutorial17b/vmfmodel/vmf-wire.lock) gives `title` field number 3. Commit this file with the model so that future builds check the same numbers.

To exchange a snapshot with another language, try the [four playlist readers](../start/README.md#exchange-a-protobuf-snapshot).

## Run the lesson

With JDK 21, run `./gradlew run` from `VMF-Tutorial-17b`. On Windows, use `.\gradlew.bat run`.

```text
Now: Published
Saved: Draft
```

> **Try it**
>
> Move `draft.setTitle("Published")` just above `codec.write`. What title do you get back this time?

[Exchange a selected track with another language](../start/java/Protobuf.java) with `sh gradlew lesson12` from [`start`](../start/java/README.md#run-the-player). The player writes `build/java.pb`. Append `--args=build/csharp.pb` to read a C# snapshot instead.
