/** One issue in the list. */
export class IssueRow {
  constructor(list, name) {
    this.button = list.getByRole('button', { name });
    this.status = this.button.locator('.status');
    this.checklist = this.button.getByTitle('Checklist');
    this.blocked = this.button.locator('.tag--blocked');
  }

  open() {
    return this.button.click();
  }
}
