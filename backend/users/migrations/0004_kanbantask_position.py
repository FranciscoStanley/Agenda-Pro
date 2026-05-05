from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0003_user_can_access_agenda_user_can_access_kanban_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="kanbantask",
            name="position",
            field=models.PositiveIntegerField(default=0),
        ),
    ]
