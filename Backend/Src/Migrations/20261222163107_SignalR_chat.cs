using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Src.Migrations
{
    /// <inheritdoc />
    public partial class SignalR_chat : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Messages_ListingId",
                table: "Messages");

            migrationBuilder.CreateIndex(
                name: "IX_Messages_ListingId_SentAt",
                table: "Messages",
                columns: new[] { "ListingId", "SentAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Messages_ListingId_SentAt",
                table: "Messages");

            migrationBuilder.CreateIndex(
                name: "IX_Messages_ListingId",
                table: "Messages",
                column: "ListingId");
        }
    }
}
