# passport_helpers.py — общие функции для паспортов товаров
from flask import url_for


def _static(path):
    """Путь из catalog_data → реальный URL статики. Пусто/нет файла — None."""
    if not path:
        return None
    return url_for('static', filename=path.lstrip('/'))


def _images_list(images):
    """Приводит "images" варианта к списку URL, какого бы вида он ни был:
       ["img/x.png"] — список путей;
       {"slug": "img/x.png", ...} — словарь (старый формат, ограждения);
       "img/x.png" — одиночная строка. Пустые и битые пути пропускаются."""
    result = []
    if not images:
        return result
    if isinstance(images, str):
        url = _static(images)
        if url:
            result.append(url)
        return result
    if isinstance(images, dict):
        values = images.values()
    else:
        values = images
    for path in values:
        url = _static(path)
        if url:
            result.append(url)
    return result


def build_variant_data(item):
    """Собирает для JS: описание, характеристики, цену и картинки каждого варианта.
    Картинки: указанные в "images" варианта, иначе общая "image" товара."""
    base_desc = item.get('description', '')
    base_specs = item.get('characteristics', {})
    base_price = item.get('price')
    base_img = _static(item.get('image'))

    data = {}
    for key, v in item.get('variants', {}).items():
        urls = _images_list(v.get('images'))
        data[key] = {
            "description": v.get('description', base_desc),
            "characteristics": v.get('characteristics', base_specs),
            "price": v.get('price', base_price),
            "images": urls or ([base_img] if base_img else []),
        }
    return data