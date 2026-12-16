import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { z } from 'zod';

import { ApiError } from '../api/errors';
import { createProduct, updateProduct, type ProductInput } from '../api/products';
import { GENDERS, SIZES, type Product } from '../api/schemas';
import { showToast } from '../components/toast/toast-store';
import { Alert } from '../components/ui/Alert';
import { Button, ButtonLink } from '../components/ui/Button';
import { ChoiceGroup } from '../components/ui/ChoiceGroup';
import { TextAreaField, TextField } from '../components/ui/Field';
import { focusFirstError } from '../lib/form';
import { GENDER_LABELS } from './format';
import { ImageUploader } from './ImageUploader';
import {
  changedFields,
  fieldErrorsFromApi,
  productFormSchema,
  slugFromTitle,
  toProductInput,
  type ProductFormErrors,
} from './product-form';
import { productQuery } from './queries';
import { useImageUploads } from './use-image-uploads';

const genderOptions = GENDERS.map((gender) => ({ value: gender, label: GENDER_LABELS[gender] }));
const sizeOptions = SIZES.map((size) => ({ value: size, label: size }));

// Sin `product` crea uno nuevo. Con `product`, lo edita.
export function ProductForm({ product }: { product?: Product }) {
  const [title, setTitle] = useState(product?.title ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '');
  const [gender, setGender] = useState<string>(product?.gender ?? '');
  const [sizes, setSizes] = useState(product?.sizes ?? []);
  const [tags, setTags] = useState(product?.tags.join(', ') ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const uploads = useImageUploads(product?.images ?? []);
  // El producto como estaba al abrir el formulario: al guardar se manda solo lo que cambió
  const [original] = useState(product);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: async (input: ProductInput) => {
      if (!original) return createProduct(input);
      const updated = await updateProduct(original.id, changedFields(original, input));
      // La API devuelve el producto editado: el detalle se muestra sin pedirlo de nuevo
      queryClient.setQueryData(productQuery(updated.slug).queryKey, updated);
      return updated;
    },
    onSuccess: ({ slug }, input) => {
      void queryClient.invalidateQueries({ queryKey: ['products', 'list'] });
      showToast(original ? 'Changes saved.' : `“${input.title}” was created.`, 'success');
      navigate(`/products/${slug}`, { replace: true });
    },
    onError: (error) => {
      if (error instanceof ApiError) showErrors(fieldErrorsFromApi(error.details));
    },
  });

  function showErrors(next: ProductFormErrors) {
    // Primero se muestran los errores y después se mueve el foco, así se leen
    flushSync(() => setErrors(next));
    focusFirstError(formRef.current);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { title, slug, price, stock, gender, sizes, tags, description };
    const result = productFormSchema.safeParse(values);
    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      showErrors({
        title: fieldErrors.title?.[0],
        price: fieldErrors.price?.[0],
        stock: fieldErrors.stock?.[0],
        gender: fieldErrors.gender?.[0],
        sizes: fieldErrors.sizes?.[0],
      });
      return;
    }
    setErrors({});
    save.mutate(toProductInput(result.data, uploads.names));
  }

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form ref={formRef} className="product-form" onSubmit={handleSubmit} noValidate>
      <TextField
        label="Title"
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={errors.title}
      />
      <TextField
        label="Slug"
        name="slug"
        optional
        hint="It goes in the product's address. Leave it empty to build it from the title."
        placeholder={slugFromTitle(title)}
        value={slug}
        onChange={(event) => setSlug(event.target.value)}
        error={errors.slug}
      />
      <div className="product-form__row">
        <TextField
          label="Price (USD)"
          name="price"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          error={errors.price}
        />
        <TextField
          label="Stock"
          name="stock"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          error={errors.stock}
        />
      </div>
      <ChoiceGroup
        legend="Gender"
        type="radio"
        name="gender"
        options={genderOptions}
        selected={[gender]}
        onChange={(selected) => setGender(selected[0] ?? '')}
        error={errors.gender}
      />
      <ChoiceGroup
        legend="Sizes"
        type="checkbox"
        name="sizes"
        options={sizeOptions}
        selected={sizes}
        onChange={setSizes}
        error={errors.sizes}
      />
      <TextField
        label="Tags"
        name="tags"
        optional
        hint="Separate them with commas, like: shirt, summer"
        value={tags}
        onChange={(event) => setTags(event.target.value)}
        error={errors.tags}
      />
      <TextAreaField
        label="Description"
        name="description"
        optional
        rows={5}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        error={errors.description}
      />
      <ImageUploader uploads={uploads} />

      {save.isError && (
        <Alert title={original ? "We couldn't save the changes" : "We couldn't create the product"}>
          {hasErrors ? 'Check the fields marked in red.' : save.error.message}
        </Alert>
      )}

      <div className="product-form__actions">
        <p className="product-form__status" role="status">
          {uploads.uploading && 'Wait until the images finish uploading.'}
        </p>
        <ButtonLink to={original ? `/products/${original.slug}` : '/'} variant="secondary">
          Cancel
        </ButtonLink>
        <Button type="submit" loading={save.isPending} disabled={uploads.uploading}>
          {original ? 'Save changes' : 'Create product'}
        </Button>
      </div>
    </form>
  );
}
