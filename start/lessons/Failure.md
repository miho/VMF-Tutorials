# What survives a failed edit?

[All topics](../../README.md#topics) · [Previous](Nested.md) · [Next](Traverse.md)

**Preview** · Ada approved the draft. Publishing changes its title, attaches a cover and adds an appendix. A new title needs fresh approval. What happens when the check fails?

[Model definition](../../VMF-Tutorial-04b/src/main/vmf/eu/mihosoft/vmf/tutorial04b/vmfmodel/Node.java) · [Failure.cs](Failure.cs)

```csharp
var root = new Node { Name = "Draft", ApprovedBy = "Ada" };
var appendix = new Node { Name = "Appendix" };
var cover = new Node();
using var title = root.VmfChanges.Maintain("cover", _ =>
{
    if (root.Cover is { Name: null } page) page.Name = root.Name;
});
using var approval = root.VmfChanges.Maintain("name", _ => root.ApprovedBy = "");
void Publish()
{
    root.Name = "Published";
    if (root.HasApproval()) throw new InvalidOperationException("Stale approval");
    root.Cover = cover;
    root.Children.Add(appendix);
    root.Pages.Put("Appendix", 12);
    root.Tags.Add("public");
    root.Featured = appendix;
    root.RequireValid();
}
using var done = root.VmfChanges.AfterEdit(batch =>
    Console.WriteLine($"Failed: {batch.Failure != null}"));
using var history = UndoHistory.Open(root);
try
{
    root.Edit(Publish);
}
catch (ModelValidationException ex) when (!ex.Report.IsValid)
{
    Console.WriteLine($"{root.Name} (children: {root.Children.Count})");
    Console.WriteLine($"Cover title: {cover.Name}");
    Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
}
history.Undo();
Console.WriteLine($"After undo: {root.Name} (children: {root.Children.Count})");

try
{
    root.AtomicEdit(Publish);
}
catch (ModelValidationException ex) when (!ex.Report.IsValid)
{
    Console.WriteLine($"After rollback: {root.Name} (children: {root.Children.Count})");
    Console.WriteLine("Appendix found: " + (root.FindChildrenByName("Appendix") != null));
    Console.WriteLine($"Pages: {root.Pages.Count}, tags: {root.Tags.Count}, still featured: {appendix.FeaturedIn != null}");
    Console.WriteLine($"Can redo: {history.CanRedo}");
    Console.WriteLine($"Cover restored: {root.Cover == null && cover.Name == null}");
    Console.WriteLine($"Approval restored: {root.HasApproval()}");
}
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 04d
```

```text
Failed: True
Published (children: 1)
Cover title: Published
Appendix found: True
Failed: False
After undo: Draft (children: 0)
After rollback: Draft (children: 0)
Appendix found: False
Pages: 0, tags: 0, still featured: False
Can redo: True
Cover restored: True
Approval restored: True
```

The cover is a single `@Contains` property. Its rule gives a blank cover the document title as soon as the cover is attached. The next line sees the title. Undo and atomic rollback both detach the cover and restore its blank title. Try replacing the cover with another one. The rule runs once, even if the two covers have equal contents. Assigning the same object twice leaves the second assignment silent.

The local `Maintain` rule clears the approver as soon as the title changes. Even a direct assignment triggers it. Both writes belong to the same action. Undo and redo replay the recorded values once. A public listener runs too late to make a dependent write during atomic delivery.

The model declares `@DelegateTo(..., query = true)` on `hasApproval`. Its implementation only reads the current approver. `root.HasApproval()` sees the cleared value inside Publish and Ada’s approval after rollback. Keep the delegate and its initialization free of side effects. Install maintenance on each live instance that needs it, including after loading a snapshot.

The model declares `@Length(min = 1)` on `approvedBy`. Both edit forms let you work on a draft. The explicit `root.RequireValid()` at the end of Publish checks the resulting tree. An error throws with diagnostics in `ex.Report.Issues`. Warnings alone pass.

A validation-only list minimum works the same way. Imagine an ordinary list with `@Multiplicity(lower = 1)`. You can clear it and refill it inside one atomic edit. Check after the refill. If the list is still empty and the validation error escapes, VMF restores the original items in order. Without a check, an incomplete draft can commit.

A maintenance rule has a different failure boundary. If the rule itself throws during an atomic edit, even catching its error inside the body cannot make that edit commit. A listener throwing **after** commit leaves the committed state in place.

**Why are there only two `Failed` lines?** `root.Edit(Publish)` groups the entire publish action. Listeners see the title and approver together before Publish continues. The approval check fails, so the first batch reports failure. Undo restores the draft and sends the second batch. The history now offers redo.

Run the same action with `root.AtomicEdit(Publish)`. Inside the body, `root.Featured = appendix` also sets `appendix.FeaturedIn`. When the exception escapes, VMF removes the page entry and tag, clears both ends of the featured link and restores the original tree. Listeners see none of those temporary changes. The failed attempt contributes no batch, undo step or journal operation. Redo still works.

Both calls group a successful publish into one undo step with history open. Use the atomic form when a later check can reject the whole action. It already groups the changes. Keep the body synchronous. A listener error after commit leaves the changes in place.

**Where did the appendix go?** The children carry `@Keyed(by = "name")`, so VMF generates `root.FindChildrenByName("Appendix")`. The lookup finds the child after the ordinary edit fails. After atomic rollback the lookup is empty. Renaming a child updates the lookup immediately. Both edit forms check each write and reject missing or duplicate names among siblings.

**Why add the appendix first?** Both ends of a two-way reference must belong to the same atomic root when you connect them. That includes anyone who would lose an existing link. A link to another document is rejected before either end changes.

This snapshot also supports ordered sets and sets of model objects, including contained objects. VMF tracks model writes without cloning the tree. Keep files and messages outside the edit. [See the supported model types and guarantees](https://github.com/miho/VMF/blob/stabilize-0.7/docs/observing-models.md#edit-and-rollback).

**Upgrading from 0.6** · Regenerate your models. Keep `root.Edit(Publish)` for live grouping. Use `root.AtomicEdit(Publish)` when a failed approval check must remove the appendix silently.

> **Try it**
>
> Move `root.Featured = appendix` before the line that adds the appendix. Run the atomic call on its own. Which object is still outside the document when VMF checks the link?
